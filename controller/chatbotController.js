const db = require("../models");

const Barang = db.Barang;
const Kategori = db.Kategori;

const URL_OPENROUTER = "https://openrouter.ai/api/v1/chat/completions";
// Model gratis dari OpenRouter, bisa diganti lewat .env (OPENROUTER_MODEL)
const MODEL_BAWAAN = "openrouter/free";

// Jawaban cadangan bila layanan AI tidak dapat dihubungi
const JAWABAN_CADANGAN =
    "Maaf, asisten AI sedang tidak dapat dihubungi. Beberapa hal yang sering ditanyakan:\n" +
    "- Cari barang: buka Beranda, ketik kata kunci atau pilih kategori.\n" +
    "- Beli barang: buka detail barang, tekan Pesan, lalu tunggu penjual menyetujui.\n" +
    "- Pembayaran dan serah terima dilakukan langsung (COD) di luar aplikasi. " +
    "Nomor HP penjual muncul setelah pesanan Disetujui.\n" +
    "- Jual barang: buka Barang Saya, tekan tombol tambah, isi judul, harga, kategori, kondisi, dan deskripsi.";

const rupiah = (angka) => "Rp" + Number(angka).toLocaleString("id-ID");

// Data katalog terbaru dari database sebagai bahan jawaban AI
async function ambilKonteks() {
    const kategori = await Kategori.findAll({ attributes: ["nama"], order: [["nama", "ASC"]] });
    const barang = await Barang.findAll({
        where: { status: "Tersedia" },
        attributes: ["judul", "harga", "kondisi"],
        include: [{ model: Kategori, as: "kategori", attributes: ["nama"] }],
        order: [["id", "DESC"]],
        limit: 30
    });

    const daftarKategori = kategori.map((k) => k.nama).join(", ") || "(belum ada)";
    const daftarBarang = barang.length
        ? barang.map((b) => `- ${b.judul} | ${rupiah(b.harga)} | ${b.kondisi} | ${b.kategori ? b.kategori.nama : "-"}`).join("\n")
        : "(belum ada barang tersedia)";

    return { daftarKategori, daftarBarang };
}

function instruksiSistem({ daftarKategori, daftarBarang }) {
    return (
        "Kamu adalah Asisten OperKos, chatbot di aplikasi OperKos: aplikasi jual beli barang kos bekas " +
        "(preloved) antar mahasiswa. Jawab dalam Bahasa Indonesia yang ramah, singkat, dan jelas.\n\n" +
        "Aturan aplikasi:\n" +
        "- Peran: Client (bisa menjual dan membeli) dan Admin (kelola kategori dan pengguna).\n" +
        "- Alur pesanan: Diajukan -> Disetujui -> Selesai, atau Dibatalkan. Barang menjadi Terjual saat pesanan Selesai.\n" +
        "- Pembayaran dan serah terima dilakukan langsung (COD) di luar aplikasi. Aplikasi tidak memproses pembayaran.\n" +
        "- Nomor HP penjual dan pembeli baru terlihat setelah pesanan Disetujui.\n" +
        "- Kondisi barang: Seperti Baru, Bagus, atau Layak Pakai.\n" +
        "- Pengguna tidak bisa memesan atau memfavoritkan barangnya sendiri.\n\n" +
        `Kategori yang ada: ${daftarKategori}\n\n` +
        `Barang yang sedang tersedia (judul | harga | kondisi | kategori):\n${daftarBarang}\n\n` +
        "Hanya sebutkan barang yang ada di daftar di atas, jangan mengarang barang atau harga. " +
        "Jangan pernah memberikan nomor HP, email, atau data pribadi pengguna. " +
        "Jika pertanyaan tidak berhubungan dengan OperKos atau barang kos, arahkan kembali dengan sopan."
    );
}

// Riwayat percakapan opsional dari tampilan chat (maksimal 6 pesan terakhir)
function bersihkanRiwayat(riwayat) {
    if (!Array.isArray(riwayat)) return [];
    return riwayat
        .filter((r) => r && ["user", "assistant"].includes(r.role) && typeof r.content === "string")
        .slice(-6)
        .map((r) => ({ role: r.role, content: r.content.slice(0, 1000) }));
}

async function tanyaOpenRouter(messages) {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) return null;

    const respons = await fetch(URL_OPENROUTER, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "X-Title": "OperKos API"
        },
        body: JSON.stringify({
            model: process.env.OPENROUTER_MODEL || MODEL_BAWAAN,
            messages,
            max_tokens: 600,
            temperature: 0.4
        }),
        signal: AbortSignal.timeout(25000)
    });
    if (!respons.ok) {
        console.error("OpenRouter gagal:", respons.status, await respons.text());
        return null;
    }

    const hasil = await respons.json();
    const jawaban = hasil.choices && hasil.choices[0] && hasil.choices[0].message && hasil.choices[0].message.content;
    return jawaban ? jawaban.trim() : null;
}

// POST /api/chatbot: pertanyaan pengguna dijawab AI berdasarkan data OperKos
async function tanyaChatbot(req, res) {
    try {
        const pesan = String(req.body.pesan || "").trim();
        if (!pesan) {
            return res.status(400).json({ message: "Data tidak valid.", errors: { pesan: "Pesan wajib diisi." } });
        }
        if (pesan.length > 500) {
            return res.status(400).json({ message: "Data tidak valid.", errors: { pesan: "Pesan maksimal 500 karakter." } });
        }

        const konteks = await ambilKonteks();
        const messages = [
            { role: "system", content: instruksiSistem(konteks) },
            ...bersihkanRiwayat(req.body.riwayat),
            { role: "user", content: pesan }
        ];

        let jawaban = null;
        try {
            jawaban = await tanyaOpenRouter(messages);
        } catch (error) {
            console.error("OpenRouter error:", error.message);
        }

        return res.status(200).json({
            message: "Berhasil.",
            data: { jawaban: jawaban || JAWABAN_CADANGAN, sumber: jawaban ? "ai" : "cadangan" }
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

module.exports = { tanyaChatbot };
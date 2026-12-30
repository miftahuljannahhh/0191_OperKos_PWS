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
        ? barang.map((b) => `- ${b.judul}, ${rupiah(b.harga)}, kondisi ${b.kondisi}, kategori ${b.kategori ? b.kategori.nama : "-"}`).join("\n")
        : "(belum ada barang tersedia)";

    return { daftarKategori, daftarBarang };
}

function instruksiSistem({ daftarKategori, daftarBarang }) {
    return (
        "Kamu adalah Opi, asisten chatbot di aplikasi OperKos: aplikasi jual beli barang kos bekas " +
        "(preloved) untuk pengguna umum. Setiap pengguna bisa menjadi penjual sekaligus pembeli. Jawab dalam Bahasa Indonesia yang santai dan akrab ala anak muda, tetap sopan, singkat, dan jelas.\n\n" +
        "Aturan aplikasi:\n" +
        "- Peran: Client (bisa menjual dan membeli) dan Admin (kelola kategori dan pengguna).\n" +
        "- Alur pesanan: Diajukan -> Disetujui -> Selesai, atau Dibatalkan. Barang menjadi Terjual saat pesanan Selesai.\n" +
        "- Pembayaran dan serah terima dilakukan langsung (COD) di luar aplikasi. Aplikasi tidak memproses pembayaran.\n" +
        "- Nomor HP penjual dan pembeli baru terlihat setelah pesanan Disetujui.\n" +
        "- Kondisi barang: Seperti Baru, Bagus, atau Layak Pakai.\n" +
        "- Pengguna tidak bisa memesan atau memfavoritkan barangnya sendiri.\n\n" +
        `Kategori yang ada: ${daftarKategori}\n\n` +
        `Barang yang sedang tersedia (judul, harga, kondisi, kategori):\n${daftarBarang}\n\n` +
        "Hanya sebutkan barang yang ada di daftar di atas, jangan mengarang barang atau harga. " +
        "Jangan pernah memberikan nomor HP, email, atau data pribadi pengguna. Tulis teks biasa tanpa format Markdown (tanpa tanda * atau #). " +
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

// Satu kali permintaan ke OpenRouter. Mengembalikan teks jawaban, atau null bila kosong/gagal.
async function mintaJawaban(apiKey, messages) {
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
            // Model gratis bisa berupa model "berpikir" (reasoning) yang memakai token sebelum menjawab,
            // jadi batas token dibuat longgar dan proses berpikirnya diminta singkat serta tidak dikirim
            max_tokens: 2000,
            reasoning: { effort: "low", exclude: true },
            temperature: 0.4
        }),
        signal: AbortSignal.timeout(25000)
    });
    if (!respons.ok) {
        console.error("OpenRouter gagal:", respons.status, (await respons.text()).slice(0, 300));
        return null;
    }

    const hasil = await respons.json();
    const pilihan = hasil.choices && hasil.choices[0];
    const isi = pilihan && pilihan.message && pilihan.message.content;
    if (typeof isi === "string" && isi.trim()) return isi.trim();

    console.error("OpenRouter jawaban kosong:", hasil.model, pilihan && pilihan.finish_reason);
    return null;
}

// Coba maksimal 2 kali, karena router gratis bisa memilih model lain pada percobaan kedua
async function tanyaOpenRouter(messages) {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
        console.error("OPENROUTER_API_KEY belum diisi, memakai jawaban cadangan.");
        return null;
    }

    for (let percobaan = 1; percobaan <= 2; percobaan++) {
        const jawaban = await mintaJawaban(apiKey, messages);
        if (jawaban) return jawaban;
    }
    return null;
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
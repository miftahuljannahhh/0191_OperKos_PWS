// Halaman aplikasi OperKos (/app). Semua data diambil dari API di /api.
// Client: Katalog, Barang Saya, Pesanan, Favorit, Profil. Admin: Kategori, Akun, Profil.
module.exports = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>OperKos</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource-variable/plus-jakarta-sans@5/index.css">
<style>
    :root { --hijau: #0b5d50; --tua: #0a2e28; --lembut: #e3f1ec; --kuning: #ffc94a; --garis: #dfe5e0; --redup: #55655f; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: "Plus Jakarta Sans Variable", system-ui, "Segoe UI", sans-serif; background: #f7f8f5; color: #10231f; -webkit-font-smoothing: antialiased; }
    header { position: sticky; top: 0; z-index: 5; background: rgba(255, 255, 255, .94); backdrop-filter: blur(10px); border-bottom: 1px solid var(--garis); }
    .baris, nav, main { max-width: 1160px; margin: 0 auto; }
    .baris { padding: 14px 24px 8px; display: flex; align-items: center; gap: 14px; }
    .merek { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 20px; letter-spacing: -.02em; color: inherit; text-decoration: none; margin-right: auto; }
    .logo { width: 36px; height: 36px; border-radius: 50% 50% 50% 8px; background: var(--hijau); color: var(--kuning); display: grid; place-items: center; }
    #namaPengguna { font-weight: 600; font-size: 14px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    nav { padding: 0 24px 12px; display: flex; gap: 6px; overflow-x: auto; }
    nav:empty { display: none; }
    nav button { flex: none; background: none; border: 0; border-radius: 999px; padding: 9px 16px; font: inherit; font-size: 15px; font-weight: 600; color: var(--redup); cursor: pointer; }
    nav button:hover { background: var(--lembut); }
    nav button.aktif { background: var(--tua); color: #fff; }
    main { padding: 28px 24px 120px; }
    h1 { font-size: 32px; line-height: 1.15; letter-spacing: -.03em; margin: 0; text-wrap: balance; }
    h2 { font-size: 18px; line-height: 1.3; letter-spacing: -.01em; margin: 0; overflow-wrap: anywhere; }
    .kepala { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 14px; margin-bottom: 20px; }
    .kepala.sambutan { background: var(--hijau); color: #fff; border-radius: 28px; padding: 44px 40px 72px; margin-bottom: -34px; }
    .kepala.sambutan h1 { font-size: clamp(30px, 5vw, 48px); max-width: 17ch; }
    .sambutan + .alat { margin: 0 24px 32px; padding: 12px; background: #fff; border-radius: 20px; box-shadow: 0 12px 32px rgba(10, 46, 40, .14); }
    .alat { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; }
    .alat input { flex: 1 1 240px; }
    .alat select { flex: 0 1 210px; }
    .kisi { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 22px; }
    .kartu { background: #fff; border: 1px solid var(--garis); border-radius: 22px; padding: 20px; display: flex; flex-direction: column; gap: 8px; transition: box-shadow .2s, transform .2s; }
    .kartu:hover { transform: translateY(-3px); box-shadow: 0 14px 30px rgba(10, 46, 40, .1); }
    .kartu p { margin: 0; color: var(--redup); font-size: 15px; line-height: 1.5; overflow-wrap: anywhere; }
    .gambar { height: 132px; margin: -12px -12px 8px; border-radius: 14px; display: grid; place-items: center; background: #e9e1f5; color: #57407f; }
    .gambar svg { width: 60px; height: 60px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
    .gambar.perabot { background: #ffe6cc; color: #8a4a12; }
    .gambar.elektronik { background: #d9e8fb; color: #1f4f86; }
    .gambar.dapur { background: #dcf1d6; color: #2b6423; }
    .harga { font-size: 22px; font-weight: 800; letter-spacing: -.02em; color: var(--hijau); }
    .status { align-self: flex-start; background: var(--lembut); color: var(--hijau); border-radius: 999px; padding: 4px 12px; font-size: 13px; font-weight: 700; }
    .aksi { display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; padding-top: 10px; }
    input, select, textarea { width: 100%; border: 1px solid #bccac4; border-radius: 12px; padding: 13px 14px; font: inherit; color: inherit; background: #fff; }
    input[type=checkbox] { width: 22px; height: 22px; accent-color: var(--hijau); }
    label { display: block; font-size: 14px; font-weight: 700; margin: 16px 0 7px; }
    .tombol { border: 1px solid var(--hijau); border-radius: 12px; background: var(--hijau); color: #fff; padding: 11px 18px; font: inherit; font-size: 15px; font-weight: 700; cursor: pointer; }
    .tombol:hover { background: var(--tua); border-color: var(--tua); }
    .tombol.garis { background: #fff; color: var(--hijau); border-color: #b9cdc6; }
    .tombol.garis:hover { background: var(--lembut); }
    .tombol.bahaya { background: #fff; color: #a92a20; border-color: #e6c0bc; }
    .tombol.bahaya:hover { background: #fdf0ee; }
    .tombol.merah { background: #b3261e; border-color: #b3261e; }
    .tombol.merah:hover { background: #8c1d17; border-color: #8c1d17; }
    .tombol.ikon { width: 46px; height: 46px; padding: 0; display: grid; place-items: center; }
    .tombol.ikon svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    .tombol:disabled { opacity: .6; cursor: default; }
    :focus-visible { outline: 3px solid var(--kuning); outline-offset: 2px; }
    .salah { color: #a92a20; font-size: 13px; margin-top: 5px; }
    .masuk { max-width: 440px; margin: 32px auto; background: #fff; border: 1px solid var(--garis); border-radius: 28px; padding: 36px; box-shadow: 0 18px 44px rgba(10, 46, 40, .08); }
    .masuk form + p { margin: 24px 0 10px; color: var(--redup); }
    dialog { width: min(480px, calc(100vw - 32px)); border: 0; border-radius: 24px; padding: 28px; color: inherit; }
    dialog h2 { font-size: 22px; }
    dialog::backdrop { background: rgba(10, 46, 40, .55); }
    #kabar { position: fixed; z-index: 20; left: 50%; top: 20px; transform: translateX(-50%); max-width: calc(100vw - 32px); background: var(--tua); color: #fff; border-radius: 14px; padding: 14px 20px; font-weight: 600; }
    #bukaChat { position: fixed; z-index: 10; right: 24px; bottom: 24px; border: 0; border-radius: 999px; padding: 16px 24px; background: var(--kuning); color: var(--tua); font: inherit; font-weight: 800; cursor: pointer; box-shadow: 0 10px 28px rgba(10, 46, 40, .28); }
    #chat { position: fixed; z-index: 11; right: 24px; bottom: 24px; width: min(390px, calc(100vw - 32px)); height: min(580px, calc(100dvh - 48px)); display: flex; flex-direction: column; background: #fff; border-radius: 24px; overflow: hidden; box-shadow: 0 24px 64px rgba(10, 46, 40, .32); }
    .chatKepala { display: flex; justify-content: space-between; align-items: center; background: var(--hijau); color: #fff; padding: 12px 12px 12px 20px; }
    .chatKepala button { background: none; border: 0; color: #fff; font: inherit; font-weight: 700; padding: 10px; cursor: pointer; }
    #obrolan { flex: 1; overflow-y: auto; padding: 18px; display: flex; flex-direction: column; gap: 10px; background: #f7f8f5; }
    .pesan { max-width: 86%; padding: 11px 15px; border-radius: 18px; font-size: 15px; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; }
    .pesan.asisten { align-self: flex-start; background: #fff; border: 1px solid var(--garis); border-bottom-left-radius: 5px; }
    .pesan.saya { align-self: flex-end; background: var(--hijau); color: #fff; border-bottom-right-radius: 5px; }
    .titik span { display: inline-block; width: 8px; height: 8px; margin-right: 4px; border-radius: 50%; background: var(--hijau); animation: titik 1.2s infinite; }
    .titik span:nth-child(2) { animation-delay: .2s; }
    .titik span:nth-child(3) { animation-delay: .4s; }
    @keyframes titik { 0%, 60%, 100% { opacity: .3; } 30% { opacity: 1; } }
    #formChat { display: flex; gap: 8px; padding: 12px; border-top: 1px solid var(--garis); }
    .profil { max-width: 520px; margin: 0 auto; background: #fff; border: 1px solid var(--garis); border-radius: 28px; padding: 36px; display: flex; flex-direction: column; align-items: center; gap: 12px; }
    .profil h1 { text-align: center; overflow-wrap: anywhere; }
    .profil .status { align-self: center; margin-bottom: 12px; }
    .profil .tombol { width: 100%; margin-top: 16px; padding: 14px; }
    .inisial { width: 104px; height: 104px; border-radius: 50% 50% 50% 22px; background: var(--kuning); color: var(--tua); font-size: 46px; font-weight: 800; display: grid; place-items: center; }
    .data { width: 100%; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 16px; padding: 14px 0; border-top: 1px solid var(--garis); }
    .data span { color: var(--redup); }
    .data strong { overflow-wrap: anywhere; }
    .saran { display: flex; flex-wrap: wrap; gap: 8px; }
    .saran button { border: 1px solid #b9cdc6; border-radius: 999px; background: #fff; color: var(--hijau); padding: 9px 14px; font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
    .saran button:hover { background: var(--lembut); }
    #kabar:empty, [hidden] { display: none !important; }
    @media (max-width: 600px) { .kepala.sambutan { padding: 32px 24px 64px; } .sambutan + .alat { margin: 0 12px 24px; } .masuk { padding: 26px; } }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
</style>
</head>
<body>
<header>
    <div class="baris">
        <a class="merek" href="/"><span class="logo">O</span>OperKos</a>
        <span id="namaPengguna"></span>
        <button id="keluar" class="tombol garis ikon" type="button" title="Keluar" aria-label="Keluar" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9"/></svg></button>
    </div>
    <nav id="menu"></nav>
</header>
<main id="isi"></main>
<dialog id="kotak"></dialog>
<div id="kabar" role="status"></div>
<button id="bukaChat" type="button" hidden>Tanya KosBot</button>
<section id="chat" aria-label="Chat dengan KosBot" hidden>
    <div class="chatKepala"><strong>KosBot</strong><button id="tutupChat" type="button">Tutup</button></div>
    <div id="obrolan" aria-live="polite"></div>
    <form id="formChat">
        <input id="isiChat" maxlength="500" placeholder="Tanya apa aja soal OperKos" aria-label="Pertanyaan" autocomplete="off">
        <button id="kirimChat" class="tombol" type="submit">Kirim</button>
    </form>
</section>

<script>
    // ===== 1. Pembantu =====
    const $ = (id) => document.getElementById(id);
    const rupiah = (angka) => "Rp" + Number(angka).toLocaleString("id-ID");
    const tanggal = (t) => new Date(t).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
    let pengguna = null;
    let nomorHalaman = 0;

    // Membuat elemen HTML. Teks dimasukkan sebagai teks biasa, jadi tidak bisa menjalankan kode.
    function buat(tag, atribut, ...anak) {
        const e = document.createElement(tag);
        for (const [k, v] of Object.entries(atribut || {})) {
            if (k === "klik") e.addEventListener("click", v);
            else if (k === "kelas") e.className = v;
            else if (v === true) e.setAttribute(k, "");
            else if (v !== false && v !== undefined && v !== null) e.setAttribute(k, v);
        }
        e.append(...anak.flat(2).filter((a) => a !== null && a !== undefined && a !== false));
        return e;
    }
    const tombol = (teks, klik, gaya) => buat("button", { type: "button", kelas: "tombol " + (gaya || ""), klik }, teks);

    let jedaKabar;
    function kabar(teks) {
        $("kabar").textContent = teks;
        clearTimeout(jedaKabar);
        jedaKabar = setTimeout(() => { $("kabar").textContent = ""; }, 3500);
    }

    // ===== 2. Hubungan ke API =====
    const simpanToken = (d) => {
        sessionStorage.setItem("accessToken", d.accessToken);
        sessionStorage.setItem("refreshToken", d.refreshToken);
    };

    function kirim(metode, alamat, data) {
        const headers = { "Content-Type": "application/json" };
        const token = sessionStorage.getItem("accessToken");
        if (token) headers.Authorization = "Bearer " + token;
        return fetch("/api" + alamat, { method: metode, headers, body: data ? JSON.stringify(data) : undefined });
    }

    // Access token habis (401): minta token baru sekali. Permintaan bersamaan memakai proses yang sama.
    let sedangPerbarui = null;
    function perbaruiToken() {
        if (!sedangPerbarui) {
            sedangPerbarui = (async () => {
                const refreshToken = sessionStorage.getItem("refreshToken");
                if (!refreshToken) return false;
                const r = await kirim("POST", "/auth/refresh", { refreshToken });
                if (!r.ok) return false;
                simpanToken((await r.json()).data);
                return true;
            })().finally(() => { sedangPerbarui = null; });
        }
        return sedangPerbarui;
    }

    async function api(metode, alamat, data) {
        let r;
        try {
            r = await kirim(metode, alamat, data);
            if (r.status === 401 && pengguna !== null && (await perbaruiToken())) r = await kirim(metode, alamat, data);
        } catch (e) {
            throw new Error("Tidak dapat terhubung ke server.");
        }
        const hasil = await r.json().catch(() => ({}));
        if (r.ok) return hasil;
        if (r.status === 401 && pengguna !== null) {
            keluarkan();
            throw new Error("Sesi berakhir, silakan masuk lagi.");
        }
        const galat = new Error(hasil.message || "Terjadi kesalahan.");
        galat.kolom = hasil.errors || {};
        throw galat;
    }

    // ===== 3. Formulir dan dialog =====
    // kolom: { nama, label, tipe, pilihan, nilai }. Pesan kesalahan dari API tampil di bawah kolomnya.
    function formulir(kolom, teksTombol, simpan, batal) {
        const pesan = {};
        const isian = {};
        const umum = buat("div", { kelas: "salah", role: "alert" });
        const kirimkan = buat("button", { type: "submit", kelas: "tombol" }, teksTombol);
        const form = buat("form", { novalidate: true }, kolom.map((k) => {
            const id = "f_" + k.nama;
            let input;
            if (k.tipe === "select") {
                input = buat("select", { id }, k.pilihan.map(([v, t]) => buat("option", { value: v }, t)));
            } else if (k.tipe === "textarea") {
                input = buat("textarea", { id, rows: 3 });
            } else {
                input = buat("input", { id, type: k.tipe || "text" });
            }
            if (k.tipe === "checkbox") input.checked = Boolean(k.nilai);
            else if (k.nilai !== undefined && k.nilai !== null) input.value = k.nilai;
            isian[k.nama] = input;
            pesan[k.nama] = buat("div", { kelas: "salah" });
            return [buat("label", { for: id }, k.label), input, pesan[k.nama]];
        }), umum, buat("div", { kelas: "aksi" }, kirimkan, batal && tombol("Batal", batal, "garis")));

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            umum.textContent = "";
            Object.values(pesan).forEach((p) => { p.textContent = ""; });
            const data = {};
            kolom.forEach((k) => { data[k.nama] = k.tipe === "checkbox" ? isian[k.nama].checked : isian[k.nama].value; });
            kirimkan.disabled = true;
            try {
                await simpan(data);
            } catch (galat) {
                const ada = Object.entries(galat.kolom || {}).filter(([k]) => pesan[k]);
                ada.forEach(([k, t]) => { pesan[k].textContent = t; });
                if (!ada.length) umum.textContent = galat.message;
            } finally {
                kirimkan.disabled = false;
            }
        });
        return form;
    }

    const tutup = () => $("kotak").close();
    function dialog(judul, kolom, teksTombol, simpan, keterangan) {
        $("kotak").replaceChildren(
            buat("h2", {}, judul),
            keterangan ? buat("p", {}, keterangan) : "",
            formulir(kolom, teksTombol, async (data) => {
                const hasil = await simpan(data);
                tutup();
                kabar(hasil.message);
                bukaHalaman(halamanAktif);
            }, tutup)
        );
        $("kotak").showModal();
    }
    const yakin = (tanya, teksTombol, jalankan) => {
        dialog(tanya, [], teksTombol, jalankan);
        $("kotak").querySelector("[type=submit]").classList.toggle("merah", teksTombol === "Ya, keluar");
    };

    // ===== 4. Kerangka halaman daftar: judul, pencarian, saringan, dan kartu =====
    const ingatan = {}; // pencarian dan saringan terakhir setiap halaman
    function halamanDaftar({ judul, alamat, tambah, saringan = [], kartu, kosong, sambutan }) {
        const nomor = nomorHalaman;
        const ingat = ingatan[judul] || (ingatan[judul] = {});
        const kisi = buat("div", { kelas: "kisi" });
        let urutan = 0;

        async function muat() {
            const giliran = ++urutan;
            const query = new URLSearchParams(Object.entries(ingat).filter(([, v]) => v));
            try {
                const { data } = await api("GET", alamat + "?" + query);
                if (giliran !== urutan || nomor !== nomorHalaman) return; // ada permintaan yang lebih baru
                kisi.replaceChildren(...(data.length ? data.map(kartu) : [buat("p", {}, kosong)]));
            } catch (galat) {
                if (giliran === urutan && nomor === nomorHalaman) {
                    kisi.replaceChildren(buat("p", {}, galat.message), tombol("Coba lagi", muat, "garis"));
                }
            }
        }

        let jeda;
        const cari = buat("input", { type: "search", placeholder: "Cari...", "aria-label": "Cari", value: ingat.search || "" });
        cari.addEventListener("input", () => {
            clearTimeout(jeda);
            jeda = setTimeout(() => { ingat.search = cari.value.trim(); muat(); }, 300);
        });
        const pilih = saringan.map((s) => {
            const e = buat("select", { "aria-label": s.label }, s.pilihan.map(([v, t]) => buat("option", { value: v }, t)));
            e.value = ingat[s.nama] || "";
            if (e.selectedIndex < 0) e.selectedIndex = 0;
            e.addEventListener("change", () => { ingat[s.nama] = e.value; muat(); });
            return e;
        });

        kisi.append(buat("p", {}, "Memuat..."));
        $("isi").replaceChildren(
            buat("div", { kelas: "kepala" + (sambutan ? " sambutan" : "") }, buat("h1", {}, sambutan || judul), tambah && tombol(tambah.teks, tambah.klik)),
            buat("div", { kelas: "alat" }, cari, pilih),
            kisi
        );
        return muat();
    }
    const kartuIsi = (...isi) => buat("article", { kelas: "kartu" }, isi);
    const aksi = (...isi) => buat("div", { kelas: "aksi" }, isi);

    // Gambar sederhana sesuai kategori, karena API PWS tidak memakai foto
    const IKON = {
        perabot: '<path d="M6 17h36M10 17v23M38 17v23M10 27h28"/>',
        elektronik: '<rect x="7" y="9" width="34" height="23" rx="3"/><path d="M24 32v8M16 40h16"/>',
        dapur: '<path d="M9 20h30v13a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7zM4 25h5M39 25h5M12 14h24M24 9v5"/>',
        lainnya: '<path d="M8 16l16-8 16 8v17l-16 8-16-8zM8 16l16 8 16-8M24 24v17"/>'
    };
    function gambar(kategori) {
        const jenis = Object.keys(IKON).find((k) => String(kategori).toLowerCase().includes(k)) || "lainnya";
        const e = buat("div", { kelas: "gambar " + jenis, "aria-hidden": "true" });
        e.innerHTML = '<svg viewBox="0 0 48 48">' + IKON[jenis] + "</svg>";
        return e;
    }

    // ===== 5. Halaman Client =====
    const KONDISI = ["Seperti Baru", "Bagus", "Layak Pakai"].map((k) => [k, k]);
    const pilihanKategori = async () => (await api("GET", "/kategori")).data.map((k) => [k.id, k.nama]);

    async function katalog() {
        const nomor = nomorHalaman;
        const kategori = await pilihanKategori();
        if (nomor !== nomorHalaman) return;
        return halamanDaftar({
            judul: "Katalog", sambutan: "Halo " + pengguna.nama + ", cari barang apa hari ini?", alamat: "/barang", kosong: "Belum ada barang dari pengguna lain yang cocok.",
            saringan: [{ nama: "kategori_id", label: "Kategori", pilihan: [["", "Semua kategori"], ...kategori] }],
            kartu: (b) => kartuIsi(gambar(b.kategori),
                buat("h2", {}, b.judul), buat("div", { kelas: "harga" }, rupiah(b.harga)),
                buat("p", {}, b.kondisi + ", " + b.kategori), buat("p", {}, b.deskripsi), buat("p", {}, "Penjual: " + b.penjual),
                aksi(
                    tombol("Pesan", () => dialog("Pesan " + b.judul, [{ nama: "catatan", label: "Catatan (opsional)", tipe: "textarea" }], "Kirim Pesanan",
                        (d) => api("POST", "/pesanan", { barang_id: b.id, catatan: d.catatan }),
                        "Pembayaran dan serah terima dilakukan langsung dengan penjual.")),
                    tombol("Favorit", () => dialog("Simpan " + b.judul, [{ nama: "catatan", label: "Catatan (opsional)", tipe: "textarea" }], "Simpan",
                        (d) => api("POST", "/favorit", { barang_id: b.id, catatan: d.catatan })), "garis")
                )
            )
        });
    }

    async function formBarang(b) {
        try {
            const kategori = await pilihanKategori();
            dialog(b ? "Ubah Barang" : "Tambah Barang", [
                { nama: "judul", label: "Judul", nilai: b && b.judul },
                { nama: "harga", label: "Harga (Rp)", tipe: "number", nilai: b && b.harga },
                { nama: "kategori_id", label: "Kategori", tipe: "select", pilihan: kategori, nilai: b ? b.kategori_id : undefined },
                { nama: "kondisi", label: "Kondisi", tipe: "select", pilihan: KONDISI, nilai: b ? b.kondisi : undefined },
                { nama: "deskripsi", label: "Deskripsi", tipe: "textarea", nilai: b && b.deskripsi }
            ], "Simpan", (d) => (b ? api("PUT", "/barang/" + b.id, d) : api("POST", "/barang", d)));
        } catch (galat) { kabar(galat.message); }
    }

    const barangSaya = () => halamanDaftar({
        judul: "Barang Saya", alamat: "/barang", kosong: "Belum ada barang. Tekan Tambah Barang untuk mulai menjual.",
        tambah: { teks: "Tambah Barang", klik: () => formBarang() },
        kartu: (b) => kartuIsi(gambar(b.kategori),
            buat("h2", {}, b.judul), buat("div", { kelas: "harga" }, rupiah(b.harga)), buat("span", { kelas: "status" }, b.status),
            buat("p", {}, b.kondisi + ", " + b.kategori), buat("p", {}, b.deskripsi),
            aksi(
                b.status === "Tersedia" && tombol("Ubah", () => formBarang(b), "garis"),
                tombol("Hapus", () => yakin("Hapus " + b.judul + "?", "Hapus", () => api("DELETE", "/barang/" + b.id)), "bahaya")
            )
        )
    });

    function kartuPesanan(p) {
        const sayaPenjual = p.penjual_id === pengguna.id;
        const hp = sayaPenjual ? p.hp_pembeli : p.hp_penjual;
        const ubah = (teks, status, gaya) => tombol(teks, () => yakin(teks + " pesanan " + p.judul + "?", teks,
            () => api("PATCH", "/pesanan/" + p.id + "/status", { status })), gaya);
        const aktif = ["Diajukan", "Disetujui"].includes(p.status);
        return kartuIsi(
            buat("h2", {}, p.judul), buat("div", { kelas: "harga" }, rupiah(p.harga)), buat("span", { kelas: "status" }, p.status),
            buat("p", {}, sayaPenjual ? "Pembeli: " + p.pembeli : "Penjual: " + p.penjual),
            hp && buat("p", {}, "Nomor HP: " + hp), buat("p", {}, tanggal(p.tanggal)), p.catatan && buat("p", {}, "Catatan: " + p.catatan),
            aksi(
                sayaPenjual && p.status === "Diajukan" && ubah("Setujui", "Disetujui"),
                sayaPenjual && p.status === "Disetujui" && ubah("Selesaikan", "Selesai"),
                aktif && ubah("Batalkan", "Dibatalkan", "bahaya"),
                !sayaPenjual && !aktif && tombol("Hapus", () => yakin("Hapus riwayat " + p.judul + "?", "Hapus", () => api("DELETE", "/pesanan/" + p.id)), "bahaya")
            )
        );
    }
    const pesanan = () => halamanDaftar({
        judul: "Pesanan", alamat: "/pesanan", kosong: "Belum ada pesanan.", kartu: kartuPesanan,
        saringan: [
            { nama: "tipe", label: "Jenis pesanan", pilihan: [["saya", "Pesanan Saya"], ["masuk", "Pesanan Masuk"]] },
            { nama: "status", label: "Status", pilihan: [["", "Semua status"], ...["Diajukan", "Disetujui", "Selesai", "Dibatalkan"].map((s) => [s, s])] }
        ]
    });

    const favorit = () => halamanDaftar({
        judul: "Favorit", alamat: "/favorit", kosong: "Belum ada barang favorit.",
        kartu: (f) => kartuIsi(
            buat("h2", {}, f.judul), buat("div", { kelas: "harga" }, rupiah(f.harga)), buat("span", { kelas: "status" }, f.status),
            buat("p", {}, f.catatan ? "Catatan: " + f.catatan : "Tanpa catatan"),
            aksi(
                tombol("Ubah Catatan", () => dialog("Ubah Catatan", [{ nama: "catatan", label: "Catatan", tipe: "textarea", nilai: f.catatan }], "Simpan",
                    (d) => api("PUT", "/favorit/" + f.id, d)), "garis"),
                tombol("Hapus", () => yakin("Hapus " + f.judul + " dari favorit?", "Hapus", () => api("DELETE", "/favorit/" + f.id)), "bahaya")
            )
        )
    });

    // ===== 6. Halaman Admin =====
    const formKategori = (k) => dialog(k ? "Ubah Kategori" : "Tambah Kategori", [{ nama: "nama", label: "Nama kategori", nilai: k && k.nama }], "Simpan",
        (d) => (k ? api("PUT", "/kategori/" + k.id, d) : api("POST", "/kategori", d)));
    const kategori = () => halamanDaftar({
        judul: "Kategori", alamat: "/kategori", kosong: "Belum ada kategori.",
        tambah: { teks: "Tambah Kategori", klik: () => formKategori() },
        kartu: (k) => kartuIsi(buat("h2", {}, k.nama), aksi(
            tombol("Ubah", () => formKategori(k), "garis"),
            tombol("Hapus", () => yakin("Hapus kategori " + k.nama + "?", "Hapus", () => api("DELETE", "/kategori/" + k.id)), "bahaya")
        ))
    });

    const PERAN = [["CLIENT", "Client"], ["ADMIN", "Admin"]];
    const akun = () => halamanDaftar({
        judul: "Akun", alamat: "/users", kosong: "Akun tidak ditemukan.",
        tambah: { teks: "Tambah Akun", klik: () => dialog("Tambah Akun", [
            { nama: "nama", label: "Nama" }, { nama: "email", label: "Email", tipe: "email" }, { nama: "no_hp", label: "Nomor HP", tipe: "tel" },
            { nama: "password", label: "Password (minimal 8 karakter)", tipe: "password" }, { nama: "role", label: "Peran", tipe: "select", pilihan: PERAN }
        ], "Simpan", (d) => api("POST", "/users", d)) },
        kartu: (u) => kartuIsi(
            buat("h2", {}, u.nama), buat("p", {}, u.email), u.no_hp && buat("p", {}, u.no_hp),
            buat("span", { kelas: "status" }, (u.role === "ADMIN" ? "Admin" : "Client") + (u.aktif ? ", aktif" : ", nonaktif")),
            aksi(
                tombol("Ubah", () => dialog("Ubah Akun", [
                    { nama: "nama", label: "Nama", nilai: u.nama }, { nama: "role", label: "Peran", tipe: "select", pilihan: PERAN, nilai: u.role },
                    { nama: "aktif", label: "Akun aktif", tipe: "checkbox", nilai: u.aktif }
                ], "Simpan", (d) => api("PUT", "/users/" + u.id, d)), "garis"),
                u.id !== pengguna.id && tombol("Hapus", () => yakin("Hapus akun " + u.nama + "?", "Hapus", () => api("DELETE", "/users/" + u.id)), "bahaya")
            )
        )
    });

    // ===== 7. Profil, masuk, dan daftar =====
    // Profil tampil dulu, lalu bisa diubah lewat tombol Edit Profil
    async function profil() {
        const nomor = nomorHalaman;
        const { data } = await api("GET", "/profil");
        if (nomor !== nomorHalaman) return;
        const baris = (label, nilai) => buat("div", { kelas: "data" }, buat("span", {}, label), buat("strong", {}, nilai || "Belum diisi"));
        const edit = () => dialog("Edit Profil", [
            { nama: "nama", label: "Nama", nilai: data.nama }, { nama: "no_hp", label: "Nomor HP", tipe: "tel", nilai: data.no_hp }
        ], "Simpan", async (d) => {
            const hasil = await api("PUT", "/profil", d);
            pengguna.nama = hasil.data.nama;
            $("namaPengguna").textContent = hasil.data.nama;
            return hasil;
        });
        $("isi").replaceChildren(buat("section", { kelas: "profil" },
            buat("div", { kelas: "inisial", "aria-hidden": "true" }, data.nama.trim().charAt(0).toUpperCase()),
            buat("h1", {}, data.nama), buat("span", { kelas: "status" }, data.role === "ADMIN" ? "Admin" : "Client"),
            baris("Email", data.email), baris("Nomor HP", data.no_hp),
            tombol("Edit Profil", edit)
        ));
    }

    function halamanMasuk(email, keterangan) {
        $("isi").replaceChildren(buat("section", { kelas: "masuk" }, buat("h1", {}, "Masuk"), keterangan && buat("p", {}, keterangan), formulir([
            { nama: "email", label: "Email", tipe: "email", nilai: email }, { nama: "password", label: "Password", tipe: "password" }
        ], "Masuk", async (d) => {
            simpanToken((await api("POST", "/auth/login", d)).data);
            await mulai();
        }), buat("p", {}, "Belum punya akun? "), tombol("Daftar", halamanRegistrasi, "garis")));
    }

    function halamanRegistrasi() {
        $("isi").replaceChildren(buat("section", { kelas: "masuk" }, buat("h1", {}, "Daftar Akun"), formulir([
            { nama: "nama", label: "Nama" }, { nama: "email", label: "Email", tipe: "email" }, { nama: "no_hp", label: "Nomor HP", tipe: "tel" },
            { nama: "password", label: "Password (minimal 8 karakter)", tipe: "password" },
            { nama: "konfirmasi_password", label: "Ulangi password", tipe: "password" }
        ], "Daftar", async (d) => {
            await api("POST", "/auth/register", d);
            halamanMasuk(d.email, "Registrasi berhasil, silakan masuk.");
        }), buat("p", {}, "Sudah punya akun? "), tombol("Masuk", () => halamanMasuk(), "garis")));
    }

    // ===== 8. Menu dan perpindahan halaman =====
    const HALAMAN = {
        CLIENT: { Katalog: katalog, "Barang Saya": barangSaya, Pesanan: pesanan, Favorit: favorit, Profil: profil },
        ADMIN: { Kategori: kategori, Akun: akun, Profil: profil }
    };
    let halamanAktif = "";

    async function bukaHalaman(nama) {
        if (!pengguna) return;
        halamanAktif = nama;
        const nomor = ++nomorHalaman;
        document.querySelectorAll("#menu button").forEach((b) => b.classList.toggle("aktif", b.textContent === nama));
        try {
            await HALAMAN[pengguna.role][nama]();
        } catch (galat) {
            if (nomor === nomorHalaman) $("isi").replaceChildren(buat("p", {}, galat.message), tombol("Coba lagi", () => bukaHalaman(nama), "garis"));
        }
    }

    function keluarkan(keterangan) {
        pengguna = null;
        nomorHalaman++;
        sessionStorage.clear();
        Object.keys(ingatan).forEach((k) => delete ingatan[k]);
        if ($("kotak").open) tutup();
        $("menu").replaceChildren();
        $("namaPengguna").textContent = "";
        $("keluar").hidden = true;
        kosongkanChat();
        halamanMasuk("", keterangan || "Sesi berakhir, silakan masuk lagi.");
    }

    // Keluar hanya dijalankan setelah pengguna memilih yakin
    $("keluar").addEventListener("click", () => yakin("Yakin mau keluar dari akun?", "Ya, keluar", async () => {
        const refreshToken = sessionStorage.getItem("refreshToken");
        kirim("POST", "/auth/logout", { refreshToken }).catch(() => {});
        keluarkan("Kamu sudah keluar.");
        return { message: "Kamu sudah keluar." };
    }));

    // Setelah login: ambil data akun, lalu tampilkan menu sesuai perannya
    async function mulai() {
        pengguna = {};
        try {
            pengguna = (await api("GET", "/auth/me")).data;
        } catch (galat) {
            if (pengguna) keluarkan(galat.message);
            return;
        }
        const daftar = Object.keys(HALAMAN[pengguna.role]);
        ingatan["Barang Saya"] = { tipe: "saya" }; // GET /api/barang?tipe=saya
        $("menu").replaceChildren(...daftar.map((n) => buat("button", { type: "button", klik: () => bukaHalaman(n) }, n)));
        $("namaPengguna").textContent = pengguna.nama;
        $("keluar").hidden = false;
        bukaChat(false);
        bukaHalaman(daftar[0]);
    }

    // ===== 9. Chat Asisten AI (tombol melayang), memakai POST /api/chatbot =====
    let riwayat = [];
    function tulisPesan(kelas, ...isi) {
        const p = buat("div", { kelas: "pesan " + kelas }, isi);
        $("obrolan").append(p);
        $("obrolan").scrollTop = $("obrolan").scrollHeight;
        return p;
    }
    function bukaChat(buka) {
        $("chat").hidden = !buka;
        $("bukaChat").hidden = buka || !pengguna;
        if (buka && !$("obrolan").children.length) {
            tulisPesan("asisten", "Hai, aku KosBot! Lagi cari barang kos apa?");
            const saran = ["Barang paling murah apa?", "Ada meja belajar?", "Gimana cara belinya?"];
            $("obrolan").append(buat("div", { kelas: "saran", id: "saranChat" }, saran.map((s) => buat("button", {
                type: "button", klik: () => { $("isiChat").value = s; $("formChat").requestSubmit(); }
            }, s))));
        }
        if (buka) $("isiChat").focus();
    }
    function kosongkanChat() {
        riwayat = [];
        $("obrolan").replaceChildren();
        bukaChat(false);
    }
    $("bukaChat").addEventListener("click", () => bukaChat(true));
    $("tutupChat").addEventListener("click", () => bukaChat(false));
    $("formChat").addEventListener("submit", async (e) => {
        e.preventDefault();
        const pesan = $("isiChat").value.trim();
        if (!pesan) return;
        const obrolanIni = riwayat;
        $("isiChat").value = "";
        $("kirimChat").disabled = true;
        if ($("saranChat")) $("saranChat").remove();
        tulisPesan("saya", pesan);
        const titik = tulisPesan("asisten titik", buat("span"), buat("span"), buat("span"));
        try {
            const { data } = await api("POST", "/chatbot", { pesan, riwayat });
            if (obrolanIni !== riwayat) return; // sudah keluar sebelum jawaban datang
            tulisPesan("asisten", data.jawaban);
            riwayat.push({ role: "user", content: pesan }, { role: "assistant", content: data.jawaban });
        } catch (galat) {
            if (obrolanIni === riwayat) tulisPesan("asisten", (galat.kolom && galat.kolom.pesan) || galat.message);
        } finally {
            titik.remove();
            $("kirimChat").disabled = false;
        }
    });

    if (sessionStorage.getItem("accessToken")) mulai();
    else halamanMasuk();
</script>
</body>
</html>`;

// Halaman aplikasi OperKos (/app). Semua data diambil dari API di /api.
// Client: Katalog, Barang Saya, Pesanan, Favorit, Profil. Admin: Kategori, Akun, Profil.
module.exports = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>OperKos</title>
<style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; background: #f2f7f6; color: #17302c; }
    header { background: #fff; border-bottom: 1px solid #d6e3e0; }
    .baris { max-width: 1040px; margin: 0 auto; padding: 12px 20px; display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
    .merek { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 18px; color: inherit; text-decoration: none; margin-right: auto; }
    .logo { width: 36px; height: 36px; border-radius: 10px; background: #00796b; color: #fff; display: grid; place-items: center; }
    nav { max-width: 1040px; margin: 0 auto; padding: 0 12px; display: flex; overflow-x: auto; }
    nav button, nav a { flex: none; background: none; border: 0; border-bottom: 3px solid transparent; padding: 12px; font: inherit; font-weight: 600; color: #45605b; cursor: pointer; text-decoration: none; }
    nav button.aktif { color: #00574d; border-color: #00796b; }
    main { max-width: 1040px; margin: 0 auto; padding: 24px 20px 64px; }
    h1 { font-size: 26px; margin: 0; }
    h2 { font-size: 18px; margin: 0; overflow-wrap: anywhere; }
    .kepala { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 16px; }
    .alat { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; }
    .alat input { flex: 1 1 220px; }
    .alat select { flex: 0 1 200px; }
    .kisi { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 16px; }
    .kartu { background: #fff; border: 1px solid #d6e3e0; border-radius: 14px; padding: 18px; display: flex; flex-direction: column; gap: 8px; }
    .kartu p { margin: 0; color: #45605b; line-height: 1.45; overflow-wrap: anywhere; }
    .harga { font-size: 20px; font-weight: 700; color: #00574d; }
    .status { align-self: flex-start; background: #e0f0ed; color: #00574d; border-radius: 6px; padding: 3px 9px; font-size: 13px; font-weight: 600; }
    .aksi { display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; padding-top: 8px; }
    input, select, textarea { width: 100%; border: 1px solid #a9bfba; border-radius: 10px; padding: 11px; font: inherit; color: inherit; background: #fff; }
    input[type=checkbox] { width: 20px; height: 20px; }
    label { display: block; font-size: 14px; font-weight: 600; margin: 14px 0 6px; }
    .tombol { border: 1px solid #00796b; border-radius: 10px; background: #00796b; color: #fff; padding: 10px 16px; font: inherit; font-weight: 600; cursor: pointer; }
    .tombol.garis { background: #fff; color: #00574d; }
    .tombol.bahaya { background: #fff; color: #b3261e; border-color: #b3261e; }
    .tombol:disabled { opacity: .6; cursor: default; }
    :focus-visible { outline: 3px solid #4db6ac; outline-offset: 1px; }
    .salah { color: #b3261e; font-size: 13px; margin-top: 4px; }
    .masuk { max-width: 420px; margin: 40px auto; background: #fff; border: 1px solid #d6e3e0; border-radius: 14px; padding: 24px; }
    dialog { width: min(460px, calc(100vw - 32px)); border: 0; border-radius: 14px; padding: 24px; color: inherit; }
    dialog::backdrop { background: rgba(10, 30, 27, .5); }
    #kabar { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); max-width: calc(100vw - 32px); background: #17302c; color: #fff; border-radius: 10px; padding: 12px 18px; }
    #kabar:empty, [hidden] { display: none !important; }
</style>
</head>
<body>
<header>
    <div class="baris">
        <a class="merek" href="/"><span class="logo">O</span>OperKos</a>
        <span id="namaPengguna"></span>
        <button id="keluar" class="tombol garis" type="button" hidden>Keluar</button>
    </div>
    <nav id="menu"></nav>
</header>
<main id="isi"></main>
<dialog id="kotak"></dialog>
<div id="kabar" role="status"></div>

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
    const yakin = (tanya, teksTombol, jalankan) => dialog(tanya, [], teksTombol, jalankan);

    // ===== 4. Kerangka halaman daftar: judul, pencarian, saringan, dan kartu =====
    const ingatan = {}; // pencarian dan saringan terakhir setiap halaman
    function halamanDaftar({ judul, alamat, tambah, saringan = [], kartu, kosong }) {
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
            buat("div", { kelas: "kepala" }, buat("h1", {}, judul), tambah && tombol(tambah.teks, tambah.klik)),
            buat("div", { kelas: "alat" }, cari, pilih),
            kisi
        );
        return muat();
    }
    const kartuIsi = (...isi) => buat("article", { kelas: "kartu" }, isi);
    const aksi = (...isi) => buat("div", { kelas: "aksi" }, isi);

    // ===== 5. Halaman Client =====
    const KONDISI = ["Seperti Baru", "Bagus", "Layak Pakai"].map((k) => [k, k]);
    const pilihanKategori = async () => (await api("GET", "/kategori")).data.map((k) => [k.id, k.nama]);

    async function katalog() {
        const nomor = nomorHalaman;
        const kategori = await pilihanKategori();
        if (nomor !== nomorHalaman) return;
        return halamanDaftar({
            judul: "Katalog", alamat: "/barang", kosong: "Belum ada barang yang cocok.",
            saringan: [{ nama: "kategori_id", label: "Kategori", pilihan: [["", "Semua kategori"], ...kategori] }],
            kartu: (b) => kartuIsi(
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
        kartu: (b) => kartuIsi(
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
    async function profil() {
        const nomor = nomorHalaman;
        const { data } = await api("GET", "/profil");
        if (nomor !== nomorHalaman) return;
        $("isi").replaceChildren(buat("h1", {}, "Profil"), buat("p", {}, data.email), formulir([
            { nama: "nama", label: "Nama", nilai: data.nama }, { nama: "no_hp", label: "Nomor HP", tipe: "tel", nilai: data.no_hp }
        ], "Simpan", async (d) => {
            const hasil = await api("PUT", "/profil", d);
            $("namaPengguna").textContent = hasil.data.nama;
            kabar(hasil.message);
        }));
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
        halamanMasuk("", keterangan || "Sesi berakhir, silakan masuk lagi.");
    }

    $("keluar").addEventListener("click", () => {
        const refreshToken = sessionStorage.getItem("refreshToken");
        kirim("POST", "/auth/logout", { refreshToken }).catch(() => {});
        keluarkan("Kamu sudah keluar.");
    });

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
        $("menu").replaceChildren(...daftar.map((n) => buat("button", { type: "button", klik: () => bukaHalaman(n) }, n)), buat("a", { href: "/chatbot" }, "Asisten AI"));
        $("namaPengguna").textContent = pengguna.nama;
        $("keluar").hidden = false;
        bukaHalaman(daftar[0]);
    }

    if (sessionStorage.getItem("accessToken")) mulai();
    else halamanMasuk();
</script>
</body>
</html>`;

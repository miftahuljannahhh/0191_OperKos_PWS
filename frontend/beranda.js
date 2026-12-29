// Halaman depan OperKos: pengenalan singkat, tombol ke chatbot dan dokumentasi API
module.exports = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>OperKos - Jual Beli Barang Kos Bekas</title>
<style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; display: flex; flex-direction: column; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; background: #f2f7f6; color: #17302c; }
    header, main, footer { width: 100%; max-width: 960px; margin: 0 auto; padding: 24px; }
    .merek { display: flex; align-items: center; gap: 12px; font-size: 20px; font-weight: 700; }
    .logo { width: 44px; height: 44px; border-radius: 12px; background: #00796b; color: #fff; display: grid; place-items: center; }
    main { flex: 1; display: flex; flex-direction: column; justify-content: center; }
    h1 { font-size: clamp(34px, 7vw, 60px); line-height: 1.1; margin: 0 0 16px; max-width: 14ch; }
    main > p { font-size: 18px; line-height: 1.6; max-width: 52ch; margin: 0 0 28px; color: #45605b; }
    .tombol { display: flex; flex-wrap: wrap; gap: 12px; }
    .tombol a { padding: 14px 24px; border-radius: 999px; font-weight: 600; text-decoration: none; border: 2px solid #00796b; color: #00574d; }
    .tombol a.utama { background: #00796b; color: #fff; }
    .tombol a:hover { opacity: .88; }
    .fitur { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 24px; margin-top: 56px; padding-top: 24px; border-top: 1px solid #cfdedb; }
    .fitur h2 { font-size: 17px; margin: 0 0 6px; }
    .fitur p { margin: 0; line-height: 1.5; color: #45605b; }
    footer { font-size: 14px; color: #5b706c; }
</style>
</head>
<body>
<header class="merek"><div class="logo">O</div>OperKos</header>
<main>
    <h1>Barang kos bekas, pemilik baru.</h1>
    <p>Jual barang kos yang sudah tidak dipakai, atau cari yang masih layak dengan harga lebih hemat.</p>
    <div class="tombol">
        <a class="utama" href="/app">Buka OperKos</a>
        <a href="/chatbot">Tanya Asisten OperKos</a>
        <a href="/api-docs">Dokumentasi API</a>
    </div>
    <section class="fitur">
        <div><h2>Jual barang</h2><p>Pasang barang lengkap dengan harga, kategori, dan kondisinya.</p></div>
        <div><h2>Pesan barang</h2><p>Ajukan pesanan, lalu tunggu persetujuan dari penjual.</p></div>
        <div><h2>Simpan favorit</h2><p>Tandai barang yang disukai dan beri catatan sendiri.</p></div>
    </section>
</main>
<footer>Miftahul Jannah, 20240140191. Project Akhir Pengembangan Web Service 2026.</footer>
</body>
</html>`;

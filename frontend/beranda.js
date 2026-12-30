// Halaman depan OperKos: pengenalan singkat dan tombol ke aplikasi serta dokumentasi API
module.exports = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>OperKos - Jual Beli Barang Kos Bekas</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource-variable/plus-jakarta-sans@5/index.css">
<style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; display: flex; flex-direction: column; font-family: "Plus Jakarta Sans Variable", system-ui, "Segoe UI", sans-serif; background: #0b5d50; color: #fff; -webkit-font-smoothing: antialiased; }
    header, main, footer { width: 100%; max-width: 1208px; margin: 0 auto; padding: 24px; }
    header { display: flex; justify-content: space-between; align-items: center; }
    .merek { display: flex; align-items: center; gap: 10px; font-size: 22px; font-weight: 800; letter-spacing: -.02em; }
    .logo { width: 40px; height: 40px; border-radius: 50% 50% 50% 8px; background: #ffc94a; color: #0a2e28; display: grid; place-items: center; }
    a { color: inherit; }
    header a { font-weight: 600; }
    main { flex: 1; display: grid; grid-template-columns: 1.15fr 1fr; gap: 56px; align-items: center; }
    h1 { font-size: clamp(42px, 6.4vw, 80px); line-height: 1.02; letter-spacing: -.035em; font-weight: 800; margin: 0 0 22px; text-wrap: balance; }
    main p { font-size: 19px; line-height: 1.6; margin: 0 0 32px; max-width: 42ch; color: #d5e9e3; }
    .tombol { display: inline-block; padding: 18px 32px; border-radius: 999px; background: #ffc94a; color: #0a2e28; font-size: 18px; font-weight: 800; text-decoration: none; transition: transform .2s; }
    .tombol:hover { transform: translateY(-2px); }
    :focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
    .rak { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .kotak { border-radius: 28px; padding: 24px; min-height: 190px; display: flex; flex-direction: column; justify-content: space-between; font-size: 18px; font-weight: 700; }
    .kotak svg { width: 68px; height: 68px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
    .a { background: #ffe6cc; color: #8a4a12; } .b { background: #d9e8fb; color: #1f4f86; margin-top: 32px; margin-bottom: -32px; }
    .c { background: #dcf1d6; color: #2b6423; } .d { background: #e9e1f5; color: #57407f; margin-top: 32px; margin-bottom: -32px; }
    footer { font-size: 14px; color: #c3ddd5; padding-top: 56px; }
    @media (max-width: 820px) { main { grid-template-columns: 1fr; gap: 40px; } .kotak { min-height: 140px; } .kotak svg { width: 52px; height: 52px; } }
    @media (prefers-reduced-motion: reduce) { .tombol { transition: none; } }
</style>
</head>
<body>
<header>
    <div class="merek"><span class="logo">O</span>OperKos</div>
    <a href="/api-docs">Dokumentasi API</a>
</header>
<main>
    <div>
        <h1>Barang kos bekas, pemilik baru.</h1>
        <p>Jual barang kos yang sudah tidak dipakai, atau cari yang masih layak dengan harga lebih hemat.</p>
        <a class="tombol" href="/app">Buka OperKos</a>
    </div>
    <div class="rak">
        <div class="kotak a"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 17h36M10 17v23M38 17v23M10 27h28"/></svg>Perabot</div>
        <div class="kotak b"><svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="9" width="34" height="23" rx="3"/><path d="M24 32v8M16 40h16"/></svg>Elektronik</div>
        <div class="kotak c"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 20h30v13a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7zM4 25h5M39 25h5M12 14h24M24 9v5"/></svg>Peralatan dapur</div>
        <div class="kotak d"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 16l16-8 16 8v17l-16 8-16-8zM8 16l16 8 16-8M24 24v17"/></svg>Lainnya</div>
    </div>
</main>
<footer>Miftahul Jannah, 20240140191. Project Akhir Pengembangan Web Service 2026.</footer>
</body>
</html>`;

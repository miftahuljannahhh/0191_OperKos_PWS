// Halaman chat Asisten OperKos, dibuka di /chatbot
module.exports = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Asisten OperKos</title>
<style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; background: #f2f7f6; color: #17302c; }
    .wadah { max-width: 720px; margin: 0 auto; min-height: 100vh; display: flex; flex-direction: column; padding: 16px; }
    header { display: flex; align-items: center; gap: 12px; padding: 8px 4px 16px; }
    .logo { width: 44px; height: 44px; border-radius: 12px; background: #00796b; color: #fff; display: grid; place-items: center; font-weight: 700; font-size: 20px; }
    h1 { font-size: 20px; margin: 0; }
    header p { margin: 2px 0 0; font-size: 13px; color: #5b706c; }
    .kartu { background: #fff; border: 1px solid #d6e3e0; border-radius: 16px; padding: 20px; }
    label { display: block; font-size: 14px; margin: 12px 0 6px; }
    input, textarea { width: 100%; border: 1px solid #c3d3cf; border-radius: 12px; padding: 12px; font: inherit; background: #fff; }
    input:focus, textarea:focus { outline: 2px solid #00796b; border-color: transparent; }
    button { border: 0; border-radius: 999px; background: #00796b; color: #fff; padding: 12px 20px; font: inherit; font-weight: 600; cursor: pointer; }
    button:disabled { opacity: .6; cursor: default; }
    .tombol-teks { background: transparent; color: #00796b; padding: 8px 12px; }
    .error { color: #b3261e; font-size: 13px; min-height: 18px; margin-top: 8px; }
    #obrolan { flex: 1; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; padding: 4px 0 16px; }
    .pesan { max-width: 85%; padding: 10px 14px; border-radius: 16px; white-space: pre-wrap; line-height: 1.45; font-size: 15px; }
    .pesan.user { align-self: flex-end; background: #00796b; color: #fff; border-bottom-right-radius: 4px; }
    .pesan.assistant { align-self: flex-start; background: #fff; border: 1px solid #d6e3e0; border-bottom-left-radius: 4px; }
    /* UBAH 1: tiga titik bergerak saat menunggu jawaban */
    .pesan.memuat { display: flex; gap: 5px; padding: 14px 16px; }
    .pesan.memuat span { width: 8px; height: 8px; border-radius: 50%; background: #00796b; animation: titik 1.2s infinite; }
    .pesan.memuat span:nth-child(2) { animation-delay: 0.2s; }
    .pesan.memuat span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes titik { 0%, 60%, 100% { opacity: 0.3; transform: translateY(0); } 30% { opacity: 1; transform: translateY(-4px); } }
    .saran { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
    .saran button { background: #e0f0ed; color: #00574d; font-weight: 500; padding: 8px 14px; font-size: 14px; }
    form.kirim { display: flex; gap: 8px; align-items: flex-end; }
    form.kirim textarea { resize: none; height: 48px; }
    .tersembunyi { display: none !important; }
</style>
</head>
<body>
<div class="wadah">
    <header>
        <div class="logo">O</div>
        <div style="flex:1">
            <h1>Asisten OperKos</h1>
            <p>Tanya seputar barang kos bekas dan cara memakai OperKos</p>
        </div>
        <button id="keluar" class="tombol-teks tersembunyi" type="button">Keluar</button>
    </header>

    <form id="formLogin" class="kartu">
        <strong>Masuk dulu untuk memakai chatbot</strong>
        <label for="email">Email</label>
        <input id="email" type="email" autocomplete="email" required>
        <label for="password">Password</label>
        <input id="password" type="password" autocomplete="current-password" required>
        <div class="error" id="errorLogin"></div>
        <button type="submit" id="tombolLogin">Masuk</button>
    </form>

    <section id="ruangChat" class="tersembunyi" style="flex:1; display:flex; flex-direction:column;">
        <div id="obrolan"></div>
        <div class="saran" id="saran">
            <button type="button">Ada meja belajar murah?</button>
            <button type="button">Bagaimana cara membeli barang?</button>
            <button type="button">Pembayarannya bagaimana?</button>
            <button type="button">Kategori apa saja yang ada?</button>
        </div>
        <form id="formChat" class="kirim">
            <textarea id="isiPesan" maxlength="500" placeholder="Tulis pertanyaan..." required></textarea>
            <button type="submit" id="tombolKirim">Kirim</button>
        </form>
        <div class="error" id="errorChat"></div>
    </section>
</div>

<script>
    const $ = (id) => document.getElementById(id);
    let token = sessionStorage.getItem("accessToken");
    let refreshToken = sessionStorage.getItem("refreshToken");
    const riwayat = [];

    function tampilkan(sudahLogin) {
        $("formLogin").classList.toggle("tersembunyi", sudahLogin);
        $("ruangChat").classList.toggle("tersembunyi", !sudahLogin);
        $("keluar").classList.toggle("tersembunyi", !sudahLogin);
        if (sudahLogin && !$("obrolan").children.length) {
            tambahPesan("assistant", "Halo! Aku Asisten OperKos. Mau cari barang apa hari ini?");
        }
    }

    function tambahPesan(role, teks, kelas) {
        const div = document.createElement("div");
        div.className = "pesan " + role + (kelas ? " " + kelas : "");
        div.textContent = teks; // textContent: teks tidak dijalankan sebagai HTML
        $("obrolan").appendChild(div);
        div.scrollIntoView({ behavior: "smooth", block: "end" });
        return div;
    }

    function simpanToken(data) {
        token = data.accessToken;
        refreshToken = data.refreshToken;
        sessionStorage.setItem("accessToken", token);
        sessionStorage.setItem("refreshToken", refreshToken);
    }

    function hapusToken() {
        token = null;
        refreshToken = null;
        sessionStorage.clear();
    }

    // Access token kedaluwarsa: minta token baru satu kali, lalu ulangi permintaan
    async function perbaruiToken() {
        if (!refreshToken) return false;
        const r = await fetch("/api/auth/refresh", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refreshToken })
        });
        if (!r.ok) return false;
        simpanToken((await r.json()).data);
        return true;
    }

    async function kirimKeServer(pesan) {
        const kirim = () => fetch("/api/chatbot", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
            body: JSON.stringify({ pesan, riwayat })
        });
        let r = await kirim();
        if (r.status === 401 && (await perbaruiToken())) r = await kirim();
        return r;
    }

    $("formLogin").addEventListener("submit", async (e) => {
        e.preventDefault();
        $("errorLogin").textContent = "";
        $("tombolLogin").disabled = true;
        try {
            const r = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: $("email").value.trim(), password: $("password").value })
            });
            const isi = await r.json();
            if (!r.ok) {
                $("errorLogin").textContent = isi.message || "Login gagal.";
                return;
            }
            simpanToken(isi.data);
            $("password").value = "";
            tampilkan(true);
        } catch (err) {
            $("errorLogin").textContent = "Tidak dapat terhubung ke server.";
        } finally {
            $("tombolLogin").disabled = false;
        }
    });

    async function tanya(pesan) {
        pesan = pesan.trim();
        if (!pesan) return;
        $("errorChat").textContent = "";
        $("saran").classList.add("tersembunyi");
        tambahPesan("user", pesan);
        $("isiPesan").value = "";
        $("tombolKirim").disabled = true;
        const memuat = tambahPesan("assistant", "", "memuat");
        memuat.setAttribute("aria-label", "Asisten sedang menjawab");
        memuat.innerHTML = "<span></span><span></span><span></span>"; // UBAH 2: tiga titik
        try {
            const r = await kirimKeServer(pesan);
            const isi = await r.json();
            memuat.remove();
            if (r.status === 401) {
                hapusToken();
                tampilkan(false);
                $("errorLogin").textContent = "Sesi berakhir, silakan masuk lagi.";
                return;
            }
            if (!r.ok) {
                $("errorChat").textContent = (isi.errors && isi.errors.pesan) || isi.message || "Gagal mengirim pesan.";
                return;
            }
            tambahPesan("assistant", isi.data.jawaban);
            riwayat.push({ role: "user", content: pesan }, { role: "assistant", content: isi.data.jawaban });
        } catch (err) {
            memuat.remove();
            $("errorChat").textContent = "Tidak dapat terhubung ke server.";
        } finally {
            $("tombolKirim").disabled = false;
            $("isiPesan").focus();
        }
    }

    $("formChat").addEventListener("submit", (e) => { e.preventDefault(); tanya($("isiPesan").value); });
    $("isiPesan").addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); tanya($("isiPesan").value); }
    });
    document.querySelectorAll("#saran button").forEach((b) => b.addEventListener("click", () => tanya(b.textContent)));

    $("keluar").addEventListener("click", async () => {
        if (!confirm("Yakin mau keluar dari akun?")) return;
        if (refreshToken) {
            fetch("/api/auth/logout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ refreshToken })
            }).catch(() => {});
        }
        hapusToken();
        riwayat.length = 0;
        $("obrolan").innerHTML = "";
        $("saran").classList.remove("tersembunyi");
        tampilkan(false);
    });

    tampilkan(Boolean(token));
</script>
</body>
</html>`;
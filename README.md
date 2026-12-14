# Armbian Hosting on the House

Aplikasi tutorial interaktif berbasis **HTML, CSS, dan Vanilla JavaScript** untuk belajar membangun website atau aplikasi web berbiaya super hemat dengan memadukan:

1. **Domain TLD Murah** (`.my.id`, `.biz.id`, `.web.id`, `.xyz`, `.site`)
2. **Cloudflare** (DNS gratis, SSL/TLS HTTPS, caching CDN, serta **Cloudflare Tunnel / `cloudflared`** untuk menembus CGNAT ISP rumahan tanpa IP Publik)
3. **STB Bekas Ber-OS Armbian Linux** (misal Fiberhome HG680P / ZTE B860H berbasis Amlogic ARM64) sebagai server hosting hemat daya (~5–8 Watt)
4. **Google Antigravity** (`agy` CLI / Antigravity IDE) sebagai **orkestrator pusat** untuk merancang, mengaudit, memvalidasi, dan men-deploy proyek ke STB via SSH & `.agents/`

---

## Fitur Utama Aplikasi

- **Peta Arsitektur Interaktif**: Klik tiap komponen alur (Pengunjung, Domain & Cloudflare, `cloudflared`, STB Armbian, Google Antigravity) untuk melihat peran, port, dan detail teknisnya.
- **Kalkulator Estimasi Biaya**: Simulasi modal awal (perangkat STB + MicroSD) dan biaya operasional tahunan (domain + konsumsi listrik) beserta perbandingan penghematan terhadap VPS.
- **Generator Config & Prompt Orkestrator**: Menghasilkan file konfigurasi siap salin berdasarkan domain, IP lokal STB, user SSH, port, dan stack pilihan:
  - `~/.ssh/config` (`Host stb-prod`)
  - `/etc/cloudflared/config.yml`
  - `/etc/nginx/sites-available/app`
  - `.agents/rules/stb-infra.md` (aturan infrastruktur untuk Google Antigravity)
  - Master Prompt Orkestrasi siap pakai untuk `agy` CLI / Antigravity IDE
- **Panduan Manual Bertahap (Fase 0 – Fase 7)**:
  - **Fase 0**: Persiapan hardware STB, media boot, kabel LAN, dan perangkat orkestrator
  - **Fase 1**: Flash & instalasi Armbian CLI di STB bekas (termasuk pengaturan DTB & boot awal)
  - **Fase 2**: Static IP (DHCP Reservation), SSH Key `ed25519`, UFW, ZRAM/Log2Ram, dan Nginx/runtime
  - **Fase 3**: Pembelian domain TLD murah & integrasi Nameserver + SSL/TLS Cloudflare
  - **Fase 4**: Pemasangan `cloudflared` ARM64, routing DNS, dan systemd service untuk bypass CGNAT
  - **Fase 5**: Setup Google Antigravity sebagai orkestrator (`.agents/rules/`, `.agents/skills/`, SSH alias `stb-prod`, Planning Mode)
  - **Fase 6**: Build & deploy website statis atau app fullstack ringan (`Node.js`/`Python` + `SQLite`) hingga uji HTTPS via jaringan seluler
  - **Fase 7**: Monitoring suhu SoC/RAM, backup otomatis, dan rollback cepat
- **Pelacak Progres & Pencarian**: Pencarian instan langkah/perintah, filter status, tombol salin kode 1-klik, tema Gelap/Terang, serta penyimpanan progres otomatis via `localStorage`.
- **Troubleshooting & Checklist Go-Live**: Panduan solusi error umum (502 Bad Gateway, STB gagal boot/DTB, redirect loop, SSH permission denied) dan checklist kesiapan akhir.

---

## Struktur Proyek

```text
armbian-hosting-on-the-house/
├── index.html   # Struktur halaman & komponen antarmuka tutorial
├── styles.css   # Tema gelap/terang, tata letak responsif, dan styling komponen
├── app.js       # Data panduan manual, kalkulator biaya, generator config, dan interaktivitas
└── README.md    # Dokumentasi proyek
```

---

## Cara Menjalankan Secara Lokal

Aplikasi ini berjalan 100% di sisi klien tanpa dependensi eksternal maupun proses build.

### Opsi 1: Server HTTP Lokal (Direkomendasikan)

```bash
git clone https://github.com/atzartech-prog/armbian-hosting-on-the-house.git
cd armbian-hosting-on-the-house
python3 -m http.server 8080
```

Buka browser dan kunjungi `http://localhost:8080`.

### Opsi 2: Buka Langsung atau Deploy Statis

- Buka langsung berkas `index.html` melalui browser, **atau**
- Aktifkan **GitHub Pages** pada branch `main` (root `/`) agar tutorial dapat diakses langsung secara online.

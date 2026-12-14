"use strict";

const STORAGE_KEYS = {
  theme: "stb_agy_theme",
  completed: "stb_agy_completed_steps",
  readiness: "stb_agy_readiness_checks",
  openPhases: "stb_agy_open_phases"
};

const ARCH_DATA = {
  user: {
    title: "1. Pengunjung (Browser / Aplikasi Mobile)",
    summary: "Mengakses alamat domain Anda melalui HTTPS (port 443) dari mana saja di dunia (jaringan seluler 4G/5G atau WiFi lain).",
    bullets: [
      "Tidak pernah menyentuh atau mengetahui IP rumah Anda secara langsung.",
      "Menerima sertifikat SSL/TLS valid yang diterbitkan otomatis oleh Cloudflare Edge.",
      "Konten statis (HTML/CSS/JS/gambar) dilayani dari server cache Cloudflare terdekat sehingga sangat cepat."
    ]
  },
  cloudflare: {
    title: "2. Domain TLD Murah + Cloudflare Edge",
    summary: "Menjadi gerbang depan publik: DNS resolver super cepat, terminasi SSL/HTTPS, proteksi DDoS dasar, dan caching CDN gratis.",
    bullets: [
      "Domain TLD hemat seperti .my.id atau .biz.id (~Rp15.000/tahun) diarahkan Nameserver-nya ke Cloudflare.",
      "Mode SSL/TLS diset ke Full (Strict) atau Full agar enkripsi terjaga dari browser sampai ke tunnel.",
      "Mengurangi beban CPU dan bandwidth STB bekas karena aset statis di-cache di edge Cloudflare."
    ]
  },
  tunnel: {
    title: "3. Cloudflare Tunnel (cloudflared)",
    summary: "Jembatan terenkripsi outbound dari STB ke jaringan Cloudflare. Ini kunci utama agar server rumahan online tanpa IP Publik statis.",
    bullets: [
      "ISP rumahan di Indonesia (IndiHome, Biznet, Orbit, dll.) umumnya memakai CGNAT dan memblokir port masuk.",
      "cloudflared membuka koneksi keluar (outbound) ke edge Cloudflare, sehingga tidak butuh port forwarding di router.",
      "Berjalan otomatis sebagai systemd service di Armbian saat STB menyala."
    ]
  },
  stb: {
    title: "4. STB Bekas + Armbian Linux (Server Hosting)",
    summary: "Perangkat TV Box bekas (seperti HG680P / B860H berbasis Amlogic ARM64) yang diubah menjadi server Linux hemat listrik (~5–8 Watt).",
    bullets: [
      "Menjalankan Nginx sebagai reverse proxy & static web server di port lokal (127.0.0.1:80).",
      "Menjalankan aplikasi ringan (HTML/CSS/JS, Node.js + SQLite, Python FastAPI/Flask, atau Docker ringan).",
      "Dilengkapi zram, log2ram, UFW firewall, dan SSH key agar stabil serta awet untuk penyimpanan MicroSD/eMMC."
    ]
  },
  antigravity: {
    title: "5. Google Antigravity (Orkestrator Utama)",
    summary: "Pusat kendali AI-first (Antigravity CLI `agy` atau Antigravity IDE) yang merancang, menulis kode, mengaudit konfigurasi, dan men-deploy ke STB.",
    bullets: [
      "Membaca aturan infrastruktur proyek di folder .agents/rules/ (misal batasan RAM 2GB & arsitektur ARM64).",
      "Menggunakan Planning Mode & subagent untuk membagi tugas: bikin aplikasi, buat config Nginx/Cloudflared, dan uji kode.",
      "Menjalankan deploy otomatis ke STB via SSH alias (ssh stb-prod) & rsync, lalu memverifikasi respons HTTPS secara langsung."
    ]
  }
};

const PHASES_DATA = [
  {
    id: "phase-0",
    kicker: "Fase 0 • Persiapan",
    title: "Persiapan Hardware, Jaringan & Akun Orkestrator",
    duration: "20 menit",
    intro: "Sebelum menyentuh terminal, pastikan perangkat keras STB bekas, media penyimpanan, koneksi LAN, dan akun pendukung siap agar proses instalasi berjalan mulus tanpa macet di tengah jalan.",
    steps: [
      {
        id: "0.1",
        title: "Identifikasi Tipe STB Bekas & Kelengkapannya",
        why: "Tidak semua STB punya prosesor dan tata letak pin yang sama. STB berbasis Amlogic S905X / S905X2 memiliki dukungan komunitas Armbian yang paling matang.",
        details: [
          "Tipe populer di Indonesia: Fiberhome HG680P (S905X, RAM 2GB) dan ZTE B860H v1/v2.1 (S905X) atau v5 (S905X2).",
          "Pastikan adaptor listrik sesuai (umumnya 12V 1A atau 12V 1.5A/2A) dan tidak goyang agar STB tidak reboot mendadak saat beban tinggi.",
          "Siapkan tusuk gigi/paperclip (untuk menekan tombol reset tersembunyi bila diperlukan saat boot pertama dari SD Card)."
        ],
        calloutType: "warn",
        calloutText: "Hindari STB yang menggunakan SoC terkunci ketat tanpa bootloader terbuka kecuali Anda sudah memastikan ada build Armbian khusus untuk serinya."
      },
      {
        id: "0.2",
        title: "Siapkan MicroSD / Flashdisk & Kabel LAN ke Router",
        why: "Hosting server membutuhkan koneksi stabil. Menguji Armbian lewat MicroSD juga jauh lebih aman daripada langsung menimpa eMMC internal.",
        details: [
          "Gunakan MicroSD minimal 16GB/32GB Class 10 A1 (SanDisk/Samsung asli) atau USB Flashdisk berkualitas baik.",
          "Sangat disarankan menghubungkan STB langsung ke router WiFi rumah memakai kabel LAN RJ45 (Ethernet), bukan WiFi, supaya latency rendah dan tidak putus-nyambung.",
          "Siapkan Card Reader di laptop/PC (atau OTG Card Reader jika memakai HP)."
        ]
      },
      {
        id: "0.3",
        title: "Siapkan Perangkat Kerja & Instalasi Google Antigravity",
        why: "Google Antigravity akan berperan sebagai orkestrator yang mengelola kode proyek, konfigurasi Nginx/Cloudflared, dan otomasi deploy ke STB.",
        details: [
          "Buat akun gratis Cloudflare di dash.cloudflare.com.",
          "Siapkan perangkat kerja utama (Laptop Linux/macOS/Windows atau Termux di Android) dengan Git dan OpenSSH client terpasang.",
          "Pasang Google Antigravity (Antigravity IDE atau Antigravity CLI `agy`) di perangkat kerja Anda, lalu lakukan login/autentikasi awal."
        ],
        cmdLabel: "Cek kesiapan alat di perangkat kerja (Laptop / Termux)",
        cmd: "git --version\nssh -V\nagy --version",
        calloutType: "agy",
        calloutText: "Tips Orkestrator: Anda bisa menjalankan Google Antigravity langsung dari folder proyek lokal sehingga agent langsung memahami struktur website/app dan file konfigurasi STB."
      }
    ]
  },
  {
    id: "phase-1",
    kicker: "Fase 1 • Sistem Operasi STB",
    title: "Flash & Instalasi Armbian Linux di STB Bekas",
    duration: "30–45 menit",
    intro: "Mengubah STB TV Android menjadi server Linux murni berbasis Debian/Ubuntu (CLI tanpa tampilan desktop) agar ringan dan hemat RAM.",
    steps: [
      {
        id: "1.1",
        title: "Unduh Image Armbian CLI untuk Amlogic S905X/S905X2",
        why: "Versi CLI (tanpa desktop GUI) hanya memakan ~120–180 MB RAM saat idle, menyisakan banyak memori untuk aplikasi web Anda.",
        details: [
          "Unduh image Armbian Amlogic (misalnya Armbian Debian Bookworm atau Ubuntu Noble Server dari build komunitas ophub/Armbian Amlogic yang sesuai tipe STB Anda).",
          "Ekstrak file `.img.xz` hingga menjadi file `.img`."
        ],
        cmdLabel: "Contoh ekstrak image di Linux / Termux",
        cmd: "xz -d Armbian_*.img.xz\nls -lh *.img"
      },
      {
        id: "1.2",
        title: "Flash Image ke MicroSD & Atur File DTB (Device Tree)",
        why: "DTB memberi tahu kernel Linux peta hardware STB (port LAN, USB, LED, RAM). DTB yang salah membuat STB gagal boot atau LAN tidak terdeteksi.",
        details: [
          "Flash file `.img` ke MicroSD memakai BalenaEtcher / Rufus (Windows/Mac) atau perintah `dd` (Linux).",
          "Setelah selesai, buka partisi `BOOT` pada MicroSD, lalu periksa file `uEnv.txt` atau `extlinux/extlinux.conf`.",
          "Sesuaikan baris `FDT` agar menunjuk DTB board Anda (contoh umum HG680P/B860H S905X: `meson-gxl-s905x-p212.dtb` atau file dtb khusus seri STB Anda)."
        ],
        cmdLabel: "Contoh isi extlinux/extlinux.conf (sesuaikan nama DTB)",
        cmd: "LABEL Armbian\n  LINUX /zImage\n  INITRD /uInitrd\n  FDT /dtb/amlogic/meson-gxl-s905x-p212.dtb\n  APPEND root=LABEL=ROOTFS rootflags=data=writeback console=ttyAML0,115200n8 console=tty0 no_console_suspend consoleblank=0 fsck.fix=yes fsck.repair=yes net.ifnames=0"
      },
      {
        id: "1.3",
        title: "Boot Pertama STB ke Armbian & Temukan IP Lokal",
        why: "Kita mengelola STB secara headless (lewat SSH jaringan) sehingga cukup melihat IP yang didapat STB dari router.",
        details: [
          "Colokkan MicroSD ke STB dan sambungkan kabel LAN ke router.",
          "Jika STB sebelumnya masih berisi firmware Android bawaan dan belum pernah boot SD card, tekan dan tahan tombol reset (lubang kecil) sambil menyalakan adaptor listrik selama ~5–8 detik (metode tusuk gigi).",
          "Tunggu 1–2 menit, lalu buka halaman admin router (biasanya `192.168.1.1` atau `192.168.100.1`) atau pakai scanner jaringan untuk melihat IP baru bernama `armbian`."
        ],
        cmdLabel: "Atau scan IP jaringan lokal dari laptop/Termux (jika terpasang nmap)",
        cmd: "nmap -sn 192.168.1.0/24"
      },
      {
        id: "1.4",
        title: "Login SSH Pertama, Buat User Non-Root & Update Sistem",
        why: "Menjalankan aplikasi dengan user non-root lebih aman, dan pembaruan paket menutup celah keamanan dasar.",
        details: [
          "Login SSH pertama memakai `root` (password default umumnya `1234`, lalu Anda diminta mengganti password root dan membuat user baru, misal `deploy`).",
          "Pilih shell `bash` saat ditanya wizard awal Armbian.",
          "Set zona waktu ke `Asia/Jakarta` dan perbarui daftar paket."
        ],
        cmdLabel: "Perintah di STB setelah login SSH",
        cmd: "ssh root@192.168.1.50\n# Setelah wizard selesai:\nsudo timedatectl set-timezone Asia/Jakarta\nsudo apt update && sudo apt upgrade -y\nsudo apt install -y curl git ufw htop rsync unzip"
      }
    ]
  },
  {
    id: "phase-2",
    kicker: "Fase 2 • Hardening & Runtime",
    title: "IP Statis, Keamanan SSH, Optimasi Storage & Web Server",
    duration: "25 menit",
    intro: "STB bekas sering memakai MicroSD atau eMMC lawas. Pada fase ini kita mengunci IP lokal, mengamankan SSH untuk Google Antigravity, menghemat penulisan disk, dan memasang Nginx.",
    steps: [
      {
        id: "2.1",
        title: "Kunci IP Lokal STB (DHCP Reservation di Router)",
        why: "Jika listrik padam dan STB menyala ulang, IP dinamis bisa berubah dan memutus skrip deploy Antigravity.",
        details: [
          "Masuk ke pengaturan router rumah -> menu LAN / DHCP -> Static Lease / Address Reservation.",
          "Catat MAC Address interface `eth0` STB Anda, lalu ikatkan ke satu IP tetap, misalnya `192.168.1.50`."
        ],
        cmdLabel: "Cek MAC Address eth0 di STB",
        cmd: "ip link show eth0"
      },
      {
        id: "2.2",
        title: "Pasang SSH Key & Amankan Akses SSH",
        why: "SSH Key memungkinkan Google Antigravity dan laptop Anda masuk ke STB tanpa mengetik password berulang, sekaligus memblokir serangan brute-force password.",
        details: [
          "Buat pasangan kunci `ed25519` di laptop/Termux jika belum punya.",
          "Salin public key ke user `deploy` di STB menggunakan `ssh-copy-id`.",
          "Setelah yakin login pakai key berhasil, matikan `PasswordAuthentication` di STB."
        ],
        cmdLabel: "Jalankan di perangkat kerja (Laptop / Termux)",
        cmd: "ssh-keygen -t ed25519 -C \"orkestrator-antigravity\"\nssh-copy-id deploy@192.168.1.50\nssh deploy@192.168.1.50",
        calloutType: "warn",
        calloutText: "Pastikan Anda sudah sukses login memakai SSH Key sebelum mengubah PasswordAuthentication no di /etc/ssh/sshd_config!"
      },
      {
        id: "2.3",
        title: "Aktifkan Firewall UFW, ZRAM & Log2Ram",
        why: "ZRAM memperluas kapasitas kerja RAM 2GB lewat kompresi memori, sedangkan Log2Ram menahan log Linux di RAM agar MicroSD/eMMC tidak cepat rusak.",
        details: [
          "Izinkan port SSH (22) di UFW hanya dari jaringan lokal (misal `192.168.1.0/24`) karena trafik publik akan masuk lewat Cloudflare Tunnel, bukan port terbuka.",
          "Cek apakah `armbian-zram-config` dan `armbian-ramlog` sudah aktif (biasanya bawaan Armbian sudah aktif secara default)."
        ],
        cmdLabel: "Konfigurasi UFW & cek status ZRAM/RAMlog di STB",
        cmd: "sudo ufw default deny incoming\nsudo ufw default allow outgoing\nsudo ufw allow from 192.168.1.0/24 to any port 22 proto tcp\nsudo ufw enable\nsudo ufw status\nsystemctl status armbian-zram-config armbian-ramlog --no-pager"
      },
      {
        id: "2.4",
        title: "Pasang Nginx & Runtime Aplikasi Pilihan",
        why: "Nginx sangat ringan (~5–10 MB RAM) untuk menyajikan website statis HTML/CSS/JS maupun menjadi reverse proxy untuk Node.js/Python.",
        details: [
          "Pasang Nginx di STB Armbian.",
          "Jika hanya membuat website statis (HTML/CSS/JS), cukup Nginx saja—tidak perlu runtime tambahan!",
          "Jika membuat app dinamis, pasang Node.js LTS atau Python3 + venv (atau Docker jika perlu)."
        ],
        cmdLabel: "Pasang Nginx (dan opsional Node.js / Python)",
        cmd: "sudo apt install -y nginx\nsudo systemctl enable --now nginx\n# Opsional jika butuh Python venv:\nsudo apt install -y python3-venv python3-pip\n# Opsional jika butuh Node.js 20 LTS:\ncurl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -\nsudo apt install -y nodejs"
      }
    ]
  },
  {
    id: "phase-3",
    kicker: "Fase 3 • Domain & Cloudflare",
    title: "Beli Domain TLD Murah & Integrasi Cloudflare DNS + SSL",
    duration: "20 menit",
    intro: "Domain memberi identitas profesional, sementara Cloudflare menyediakan DNS tercepat, sertifikat HTTPS gratis, dan perlindungan trafik sebelum menyentuh STB Anda.",
    steps: [
      {
        id: "3.1",
        title: "Pilih & Beli Domain TLD Murah (Hindari Jebakan Renewal)",
        why: "Banyak ekstensi domain promo tahun pertama murah (misal Rp20rb) namun perpanjangan tahun kedua Rp300rb+. Pilih TLD yang memang murah secara permanen.",
        details: [
          "Rekomendasi terbaik di Indonesia: `.my.id` dan `.biz.id` (harga daftar & perpanjangan rata-rata Rp12.000–Rp20.000/tahun di registrar lokal terakreditasi PANDI).",
          "Alternatif lain: `.web.id` (~Rp25rb–Rp55rb) atau `.xyz` 6–9 digit angka (~Rp15rb/thn via promo tertentu).",
          "Setelah domain aktif di dashboard registrar, cari menu **Nameservers / Pengaturan DNS**."
        ]
      },
      {
        id: "3.2",
        title: "Tambahkan Domain ke Cloudflare & Arahkan Nameserver",
        why: "Mengelola DNS di Cloudflare memungkinkan fitur Cloudflare Tunnel, Proxy (Orange Cloud), dan SSL gratis bekerja otomatis.",
        details: [
          "Login ke dash.cloudflare.com -> klik **Add a site / Onboard a domain** -> masukkan nama domain Anda -> pilih paket **Free ($0)**.",
          "Cloudflare akan memberikan 2 alamat Nameserver (contoh: `alice.ns.cloudflare.com` dan `bob.ns.cloudflare.com`).",
          "Tempelkan kedua Nameserver tersebut di panel registrar domain Anda, lalu tunggu 10–60 menit hingga status di Cloudflare menjadi **Active**."
        ]
      },
      {
        id: "3.3",
        title: "Atur Mode SSL/TLS & Optimasi Keamanan Dasar",
        why: "Mencegah error redirect loop dan memastikan pengunjung selalu terhubung lewat HTTPS terenkripsi.",
        details: [
          "Di Cloudflare Dashboard -> menu **SSL/TLS -> Overview**, pilih **Full** (atau **Full (Strict)** saat memakai tunnel HTTPS/Origin Cert).",
          "Masuk ke **SSL/TLS -> Edge Certificates**, aktifkan **Always Use HTTPS** dan **Automatic HTTPS Rewrites**.",
          "Di **Caching -> Configuration**, biarkan Caching Level `Standard` untuk mempercepat loading aset statis."
        ]
      }
    ]
  },
  {
    id: "phase-4",
    kicker: "Fase 4 • Tembus CGNAT",
    title: "Hubungkan STB ke Publik dengan Cloudflare Tunnel",
    duration: "20 menit",
    intro: "Inilah bagian paling ajaib: STB Anda tetap aman di belakang router WiFi rumah tanpa membuka port apa pun di router dan tanpa membayar IP Publik.",
    steps: [
      {
        id: "4.1",
        title: "Pasang cloudflared (ARM64) di STB Armbian",
        why: "STB Amlogic S905X berjalan di arsitektur `arm64` (`aarch64`), jadi kita perlu memasang paket cloudflared khusus ARM64.",
        details: [
          "Pastikan arsitektur STB adalah `aarch64` dengan perintah `uname -m`.",
          "Tambahkan repositori resmi Cloudflare atau unduh paket `.deb` resminya."
        ],
        cmdLabel: "Install cloudflared ARM64 di Armbian STB",
        cmd: "uname -m\nsudo mkdir -p --mode=0755 /usr/share/keyrings\ncurl -fsSL https://pkg.cloudflare.com/cloudflare-main.gpg | sudo tee /usr/share/keyrings/cloudflare-main.gpg >/dev/null\necho 'deb [signed-by=/usr/share/keyrings/cloudflare-main.gpg] https://pkg.cloudflare.com/cloudflared any main' | sudo tee /etc/apt/sources.list.d/cloudflared.list\nsudo apt update && sudo apt install -y cloudflared\ncloudflared --version"
      },
      {
        id: "4.2",
        title: "Login Otorisasi & Buat Tunnel Pertama",
        why: "Menghubungkan daemon `cloudflared` di STB dengan akun Cloudflare Anda memakai sertifikat terenkripsi `cert.pem`.",
        details: [
          "Jalankan `cloudflared tunnel login` di terminal STB. Sebuah URL panjang akan muncul.",
          "Salin URL tersebut, buka di browser HP/laptop Anda, login Cloudflare, lalu pilih domain Anda dan klik **Authorize**.",
          "Setelah muncul pesan sukses, buat tunnel bernama `stb-home`."
        ],
        cmdLabel: "Login dan buat tunnel bernama stb-home",
        cmd: "cloudflared tunnel login\ncloudflared tunnel create stb-home\ncloudflared tunnel list"
      },
      {
        id: "4.3",
        title: "Buat config.yml & Arahkan DNS Domain ke Tunnel",
        why: "File `config.yml` menentukan subdomain mana diteruskan ke port lokal Nginx/App yang mana di dalam STB.",
        details: [
          "Salin UUID tunnel yang muncul dari `cloudflared tunnel list`.",
          "Buat `/etc/cloudflared/config.yml` (Anda bisa langsung menyalin hasil dari Generator Config di atas!).",
          "Daftarkan rute DNS CNAME otomatis ke Cloudflare."
        ],
        cmdLabel: "Buat config & route DNS (ganti UUID dan domain Anda)",
        cmd: "sudo mkdir -p /etc/cloudflared\n# Isi /etc/cloudflared/config.yml sesuai tab Generator di atas, lalu:\ncloudflared tunnel route dns stb-home app.domainkamu.my.id\n# Uji jalan manual sebentar (Ctrl+C untuk berhenti):\ncloudflared tunnel --config /etc/cloudflared/config.yml run stb-home"
      },
      {
        id: "4.4",
        title: "Pasang cloudflared sebagai Systemd Service Permanen",
        why: "Agar tunnel otomatis berjalan di latar belakang setiap kali STB dinyalakan ulang.",
        details: [
          "Salin kredensial `~/.cloudflared/<UUID>.json` ke `/etc/cloudflared/` jika path di config menunjuk `/etc/cloudflared/`.",
          "Daftarkan service systemd dan cek statusnya hingga aktif (`active (running)`)."
        ],
        cmdLabel: "Aktifkan systemd service cloudflared",
        cmd: "sudo cloudflared service install\nsudo systemctl enable --now cloudflared\nsudo systemctl status cloudflared --no-pager"
      }
    ]
  },
  {
    id: "phase-5",
    kicker: "Fase 5 • Orkestrasi AI",
    title: "Setup Google Antigravity sebagai Orkestrator Infrastruktur",
    duration: "15 menit",
    intro: "Alih-alih mengetik perintah manual berulang-ulang setiap kali mengubah website/app, kita konfigurasi Google Antigravity agar memahami kondisi STB dan mampu mengorkestrasi build, audit, dan deploy secara terarah.",
    steps: [
      {
        id: "5.1",
        title: "Siapkan Workspace Proyek & Aturan STB (.agents/rules/)",
        why: "Google Antigravity secara otomatis membaca folder `.agents/` di root proyek. Dengan menaruh aturan infrastruktur STB di sana, agent tidak akan menyarankan stack berat yang membuat STB kehabisan RAM.",
        details: [
          "Buat folder proyek baru di perangkat kerja Anda (misal `mkdir -p ~/projects/web-umkm && cd ~/projects/web-umkm`).",
          "Inisialisasi Git (`git init`).",
          "Buat file `.agents/rules/stb-infra.md` berisi spesifikasi STB (ARM64, RAM 2GB, target deploy `/var/www/app`, SSH alias `stb-prod`). Gunakan tab **4. Antigravity Rules** di Generator atas!"
        ],
        cmdLabel: "Buat struktur workspace proyek & folder .agents",
        cmd: "mkdir -p ~/projects/web-umkm/.agents/rules ~/projects/web-umkm/.agents/skills\ncd ~/projects/web-umkm\ngit init"
      },
      {
        id: "5.2",
        title: "Simpan SSH Alias 'stb-prod' di Perangkat Orkestrator",
        why: "Membuat alias singkat `stb-prod` di `~/.ssh/config` agar Antigravity cukup menjalankan perintah ringkas `ssh stb-prod` atau `rsync ... stb-prod:/var/www/...`.",
        details: [
          "Tambahkan blok `Host stb-prod` (dari tab **1. SSH Config** di Generator atas) ke file `~/.ssh/config`.",
          "Uji koneksi singkat `ssh stb-prod 'uname -a && free -m'` untuk memastikan koneksi instan tanpa prompt password."
        ],
        cmdLabel: "Uji koneksi alias SSH untuk Antigravity",
        cmd: "chmod 600 ~/.ssh/config\nssh stb-prod 'uname -m && free -m && df -h /'"
      },
      {
        id: "5.3",
        title: "Buat Custom Skill Deploy di .agents/skills/deploy-stb/SKILL.md",
        why: "Skill memberi prosedur standar yang selalu diikuti Google Antigravity setiap kali Anda menyuruhnya merilis pembaruan ke STB.",
        details: [
          "Buat file `.agents/skills/deploy-stb/SKILL.md` berisi langkah wajib: (1) validasi HTML/JS/test lokal, (2) sinkronisasi file via `rsync --delete`, (3) cek `sudo nginx -t`, (4) reload service, (5) verifikasi `curl -I` ke domain HTTPS publik."
        ],
        cmdLabel: "Contoh isi .agents/skills/deploy-stb/SKILL.md",
        cmd: "cat << 'EOF' > .agents/skills/deploy-stb/SKILL.md\n---\nname: deploy-stb\ndescription: Prosedur standar build, validasi, dan deploy aplikasi ke STB Armbian (stb-prod).\n---\n1. Jalankan validasi kode atau test lokal sebelum upload.\n2. Sinkronkan folder aplikasi ke stb-prod:/var/www/app memakai rsync.\n3. Pastikan permission file dimiliki user deploy/www-data.\n4. Uji konfigurasi Nginx dengan `ssh stb-prod 'sudo nginx -t'` sebelum reload.\n5. Verifikasi endpoint publik memakai curl -I dan cek log jika status bukan 200/301.\nEOF",
        calloutType: "agy",
        calloutText: "Dengan Skill ini, cukup ketik instruksi singkat di Antigravity CLI (`agy`) atau IDE Sidebar Chat seperti: 'Tambahkan halaman katalog lalu deploy ke STB'—agent akan otomatis mengikuti SOP aman ini."
      },
      {
        id: "5.4",
        title: "Aktifkan Mode Orkestrasi (Planning Mode & Subagent)",
        why: "Untuk tugas besar (membuat aplikasi + setup Nginx + verifikasi keamanan), Planning Mode membuat Antigravity menyusun rencana kerja terurut sebelum mengubah file atau menyentuh server.",
        details: [
          "Buka proyek di Antigravity IDE atau jalankan `agy` di terminal folder proyek.",
          "Gunakan `/plan` (di CLI) atau **Planning Mode** (di IDE) saat meminta perubahan besar.",
          "Biarkan Antigravity membagi peran (misal subagent pembuat frontend/API, subagent review keamanan config, dan eksekusi verifikasi akhir)."
        ]
      }
    ]
  },
  {
    id: "phase-6",
    kicker: "Fase 6 • Build & Deploy",
    title: "Membangun & Deploy Website/App Murah via Google Antigravity",
    duration: "30 menit",
    intro: "Saatnya praktik langsung! Pilih jalur Website Statis (paling cepat & hemat sumber daya) atau Aplikasi Fullstack Ringan, lalu biarkan Google Antigravity mengorkestrasi pembangunan hingga live di domain Anda.",
    steps: [
      {
        id: "6.1",
        title: "Siapkan Direktori Web & Konfigurasi Nginx di STB",
        why: "Menyiapkan rumah tujuan di STB sebelum file aplikasi dikirim oleh Antigravity.",
        details: [
          "Buat folder `/var/www/app` di STB dengan kepemilikan user `deploy` agar `rsync` tidak butuh akses root.",
          "Pasang file server block Nginx dari tab **3. Nginx Config** di Generator atas ke `/etc/nginx/sites-available/app` dan aktifkan symlink-nya."
        ],
        cmdLabel: "Persiapan folder web & symlink Nginx di STB",
        cmd: "sudo mkdir -p /var/www/app\nsudo chown -R deploy:www-data /var/www/app\nsudo chmod -R 755 /var/www/app\n# Setelah menulis /etc/nginx/sites-available/app:\nsudo ln -sf /etc/nginx/sites-available/app /etc/nginx/sites-enabled/app\nsudo rm -f /etc/nginx/sites-enabled/default\nsudo nginx -t && sudo systemctl reload nginx"
      },
      {
        id: "6.2",
        title: "Jalankan Master Prompt Orkestrasi di Google Antigravity",
        why: "Satu prompt terstruktur dari tab 5 Generator sudah cukup memicu Antigravity untuk membuat kode website/app, menguji secara lokal, mengirim ke STB, dan memverifikasi hasil deploy.",
        details: [
          "Buka tab **5. Prompt Orkestrasi** pada bagian Generator di halaman ini dan klik **Salin Kode**.",
          "Jalankan `agy` di folder proyek Anda (atau buka Agent Sidebar di Antigravity IDE), tempelkan prompt tersebut, dan setujui langkah penting yang diminta.",
          "Jika memilih **Website Statis (HTML+CSS+JS)**, Nginx langsung melayani file statis secepat kilat. Jika memilih **Node.js/Python**, Antigravity juga akan membuatkan file `systemd` service agar app tetap hidup di port lokal."
        ],
        cmdLabel: "Contoh menjalankan Antigravity CLI di folder proyek",
        cmd: "cd ~/projects/web-umkm\nagy"
      },
      {
        id: "6.3",
        title: "Uji Akses Publik HTTPS dari Luar Jaringan Rumah",
        why: "Pengujian dari WiFi rumah kadang tertipu cache lokal. Uji menggunakan paket data seluler HP membuktikan Cloudflare Tunnel dan DNS benar-benar bekerja untuk publik.",
        details: [
          "Matikan WiFi di HP Anda, aktifkan paket data 4G/5G.",
          "Buka browser dan kunjungi `https://app.domainkamu.my.id`.",
          "Pastikan ikon gembok HTTPS aktif dan halaman tampil sempurna dalam waktu singkat."
        ],
        cmdLabel: "Cek header HTTP & TLS via terminal",
        cmd: "curl -IL https://app.domainkamu.my.id"
      }
    ]
  },
  {
    id: "phase-7",
    kicker: "Fase 7 • Operasi & Perawatan",
    title: "Monitoring Kesehatan STB, Backup & Troubleshooting",
    duration: "15 menit",
    intro: "Server murah tetap bisa andal bertahun-tahun jika suhunya terjaga dan data pentingnya punya cadangan otomatis.",
    steps: [
      {
        id: "7.1",
        title: "Pantau Suhu SoC, RAM & Layanan STB",
        why: "STB bekas umumnya punya heatsink kecil. Suhu di atas 80°C dalam waktu lama bisa menyebabkan throttling atau sistem hang.",
        details: [
          "Cek suhu prosesor STB secara berkala (ideal 45°C–68°C). Jika terlalu panas, tambahkan kipas USB 5V kecil atau buka sedikit sirkulasi casing.",
          "Pantau status service `nginx` dan `cloudflared`."
        ],
        cmdLabel: "Perintah monitoring cepat (bisa dijalankan lewat ssh stb-prod)",
        cmd: "awk '{printf \"Suhu CPU: %.1f C\\n\", $1/1000}' /sys/class/thermal/thermal_zone0/temp\nfree -h\ndf -h /\nsystemctl is-active nginx cloudflared"
      },
      {
        id: "7.2",
        title: "Backup Otomatis Kode, Database SQLite & Config",
        why: "MicroSD bisa rusak kapan saja. Dengan menyimpan kode di Git dan rutin menarik backup config/database ke laptop/cloud, pemulihan hanya butuh beberapa menit.",
        details: [
          "Selalu `git commit` dan `git push` (ke repo privat GitHub/GitLab) setelah Antigravity menyelesaikan fitur.",
          "Jika memakai SQLite, jangan copy langsung file `.db` saat sedang ditulis; gunakan perintah `sqlite3 app.db '.backup backup.db'` lalu tarik via `scp`/`rsync`."
        ],
        cmdLabel: "Contoh skrip backup cepat dari laptop ke folder lokal",
        cmd: "mkdir -p ~/backups/stb-prod\nrsync -avz stb-prod:/etc/nginx/sites-available/ ~/backups/stb-prod/nginx/\nrsync -avz stb-prod:/etc/cloudflared/config.yml ~/backups/stb-prod/"
      },
      {
        id: "7.3",
        title: "Gunakan Antigravity untuk Audit & Rollback Cepat",
        why: "Jika suatu hari website mengalami error atau lambat, Antigravity bisa membaca log error Nginx & cloudflared lewat SSH lalu mendiagnosis akar masalahnya dalam hitungan detik.",
        details: [
          "Contoh prompt ke Antigravity: *'Cek log error nginx dan status cloudflared di stb-prod selama 30 menit terakhir, jelaskan penyebab jika ada error 502, dan berikan perbaikan aman.'*"
        ],
        calloutType: "agy",
        calloutText: "Kombinasi Git + SSH Alias + Antigravity Skills membuat server STB Rp150 ribuan Anda terasa seperti dikelola tim DevOps pribadi!"
      }
    ]
  }
];

const FAQ_DATA = [
  {
    q: "Error 502 Bad Gateway di Cloudflare saat membuka domain",
    a: "Artinya Cloudflare Tunnel berhasil terhubung ke STB, tetapi layanan lokal di STB (Nginx atau aplikasi pada port 80/3000) tidak merespons. Periksa di STB: `sudo systemctl status nginx`, cek port aplikasi dengan `ss -tulpn`, dan pastikan alamat di `/etc/cloudflared/config.yml` (`http://127.0.0.1:80`) cocok dengan port yang sedang listening."
  },
  {
    q: "STB tidak mau boot ke Armbian / stuck di logo TV provider",
    a: "Ada dua penyebab utama: (1) File DTB di `extlinux.conf` atau `uEnv.txt` tidak cocok dengan seri STB Anda (coba varian DTB lain untuk S905X/S905X2), atau (2) Bootloader belum beralih ke SD card—ulangi metode tombol reset (tusuk gigi) saat mencolokkan adaptor, atau coba ganti port USB/MicroSD dengan kartu SD bermerek asli."
  },
  {
    q: "Muncul error 'Too many redirects' (ERR_TOO_MANY_REDIRECTS) di browser",
    a: "Biasanya karena SSL/TLS di Cloudflare diset ke 'Flexible' sementara Nginx/app di STB melakukan redirect ke HTTPS. Ubah SSL/TLS di Cloudflare menjadi 'Full' (atau 'Full (Strict)' jika memakai Origin Cert) dan biarkan Cloudflare Tunnel menangani terminasi HTTPS."
  },
  {
    q: "Bagaimana jika lampu mati atau internet rumah terputus sebentar?",
    a: "Saat listrik & internet kembali menyala, STB Armbian akan boot otomatis, `nginx` dan aplikasi `systemd` menyala otomatis, dan `cloudflared` otomatis melakukan reconnect ke edge Cloudflare dalam ~10–30 detik. Pastikan fitur `enable` systemd sudah aktif di semua service."
  },
  {
    q: "Apakah aman memakai STB RAM 2GB untuk banyak pengunjung?",
    a: "Untuk website statis (HTML/CSS/JS) yang di-cache Cloudflare, 90%+ trafik ditahan di server Cloudflare sehingga STB hampir tidak terbebani dan sanggup melayani ribuan pengunjung harian. Untuk aplikasi dinamis/API, gunakan database ringan seperti SQLite, aktifkan ZRAM, dan hindari proses berat seperti build TypeScript/Docker langsung di dalam STB (lakukan build di laptop/orkestrator)."
  },
  {
    q: "Google Antigravity gagal menjalankan ssh stb-prod karena permission denied",
    a: "Periksa tiga hal: (1) Public key sudah ada di `/home/deploy/.ssh/authorized_keys` dengan izin folder `~/.ssh` `700` dan file `authorized_keys` `600`; (2) Host alias `stb-prod` sudah tertulis benar di `~/.ssh/config`; (3) Jika menjalankan Antigravity di sandbox/terminal tertentu, pastikan user memiliki izin membaca `~/.ssh/`."
  }
];

const READINESS_DATA = [
  { id: "r1", text: "IP lokal STB sudah di-reserve (statis) di router rumah" },
  { id: "r2", text: "Login SSH hanya memakai SSH Key (tanpa password) dan UFW aktif" },
  { id: "r3", text: "ZRAM dan Log2Ram aktif untuk menjaga keawetan MicroSD/eMMC" },
  { id: "r4", text: "Nameserver domain TLD sudah berstatus Active di Cloudflare" },
  { id: "r5", text: "Mode SSL/TLS Cloudflare diset Full / Full (Strict) + Always Use HTTPS" },
  { id: "r6", text: "Service systemd cloudflared dan nginx aktif otomatis saat reboot" },
  { id: "r7", text: "Folder .agents/rules/ dan .agents/skills/ sudah disiapkan di proyek Antigravity" },
  { id: "r8", text: "Website/app berhasil dibuka via HTTPS menggunakan jaringan seluler 4G/5G (di luar WiFi)" }
];

// State helpers
function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

let completedSteps = new Set(loadJSON(STORAGE_KEYS.completed, []));
let readinessChecks = new Set(loadJSON(STORAGE_KEYS.readiness, []));
let openPhases = new Set(loadJSON(STORAGE_KEYS.openPhases, ["phase-0", "phase-1"]));
let activeArchNode = "user";
let activeGenTab = "ssh";
let toastTimer = null;

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 2200);
}

async function copyText(text, label = "Teks") {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    showToast(`${label} berhasil disalin!`);
  } catch {
    showToast("Gagal menyalin otomatis. Silakan salin manual.");
  }
}

// Theme
function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme) || "dark";
  applyTheme(saved);
  document.getElementById("themeToggle").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem(STORAGE_KEYS.theme, next);
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.getElementById("themeIcon").textContent = theme === "dark" ? "☀️" : "🌙";
}

// Sidebar mobile drawer
function initSidebar() {
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("sidebarBackdrop");
  const toggle = document.getElementById("menuToggle");

  function closeDrawer() {
    sidebar.classList.remove("open");
    backdrop.classList.add("hidden");
  }

  toggle.addEventListener("click", () => {
    const willOpen = !sidebar.classList.contains("open");
    sidebar.classList.toggle("open", willOpen);
    backdrop.classList.toggle("hidden", !willOpen);
  });

  backdrop.addEventListener("click", closeDrawer);
  sidebar.addEventListener("click", (e) => {
    if (e.target.closest("a")) closeDrawer();
  });
}

// Architecture Diagram
function renderArchDetail(nodeKey) {
  activeArchNode = nodeKey;
  document.querySelectorAll("#archNodes .arch-node, .arch-node-wide").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.node === nodeKey);
  });

  const info = ARCH_DATA[nodeKey];
  const box = document.getElementById("archDetail");
  box.innerHTML = `
    <h3>${escapeHtml(info.title)}</h3>
    <p>${escapeHtml(info.summary)}</p>
    <ul>
      ${info.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
    </ul>
  `;
}

function initArchitecture() {
  document.querySelectorAll("[data-node]").forEach((btn) => {
    btn.addEventListener("click", () => renderArchDetail(btn.dataset.node));
  });
  renderArchDetail(activeArchNode);
}

// Cost Calculator
function formatIDR(num) {
  return "Rp" + Math.round(num).toLocaleString("id-ID");
}

function updateCalculator() {
  const tldCost = Number(document.getElementById("calcTld").value);
  const stbCost = Number(document.getElementById("calcStb").value);
  const sdCost = Number(document.getElementById("calcSd").value);
  const watt = Number(document.getElementById("calcWatt").value);

  document.getElementById("calcWattLabel").textContent = `${watt} Watt`;

  const capex = stbCost + sdCost;
  const kwhPerYear = (watt / 1000) * 24 * 365;
  const electricityYear = kwhPerYear * 1445;
  const opexYear = tldCost + electricityYear;
  const perMonth = opexYear / 12;

  const vpsYear = 75000 * 12;
  const savingsYear = Math.max(0, vpsYear - opexYear);

  document.getElementById("resCapex").textContent = formatIDR(capex);
  document.getElementById("resOpexYear").textContent = formatIDR(opexYear);
  document.getElementById("resPerMonth").textContent = `${formatIDR(perMonth)} / bln`;

  document.getElementById("resComparison").innerHTML =
    `<strong>Perbandingan Hemat:</strong> Listrik STB ${watt}W selama 1 tahun hanya sekitar <strong>${formatIDR(electricityYear)}</strong> (${kwhPerYear.toFixed(1)} kWh). ` +
    `Dibanding sewa VPS entry Rp75.000/bulan (Rp900.000/tahun), Anda berhemat sekitar <strong>${formatIDR(savingsYear)}/tahun</strong>!`;
}

function initCalculator() {
  ["calcTld", "calcStb", "calcSd", "calcWatt"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateCalculator);
  });
  updateCalculator();
}

// Config & Prompt Generator
function getGenInputs() {
  const domain = (document.getElementById("genDomain").value || "tokoku.my.id").trim();
  const sub = (document.getElementById("genSubdomain").value || "app").trim();
  const fqdn = sub === "@" || sub === "" ? domain : `${sub}.${domain}`;
  const ip = (document.getElementById("genIp").value || "192.168.1.50").trim();
  const user = (document.getElementById("genUser").value || "deploy").trim();
  const port = (document.getElementById("genPort").value || "3000").trim();
  const stack = document.getElementById("genStack").value;
  return { domain, sub, fqdn, ip, user, port, stack };
}

function buildGeneratorContent(tab, cfg) {
  if (tab === "ssh") {
    return {
      path: "~/.ssh/config (di Laptop / Termux Orkestrator)",
      code: `Host stb-prod
  HostName ${cfg.ip}
  User ${cfg.user}
  Port 22
  IdentityFile ~/.ssh/id_ed25519
  IdentitiesOnly yes
  ServerAliveInterval 30
  ServerAliveCountMax 3`
    };
  }

  if (tab === "cloudflared") {
    return {
      path: "/etc/cloudflared/config.yml (di STB Armbian)",
      code: `tunnel: <GANTI_DENGAN_UUID_TUNNEL_ANDA>
credentials-file: /etc/cloudflared/<GANTI_DENGAN_UUID_TUNNEL_ANDA>.json

ingress:
  - hostname: ${cfg.fqdn}
    service: http://127.0.0.1:80
  - service: http_status:404`
    };
  }

  if (tab === "nginx") {
    const isStatic = cfg.stack === "static";
    const locationBlock = isStatic
      ? `    root /var/www/app;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \\.(css|js|png|jpg|jpeg|webp|svg|woff2)$ {
        expires 7d;
        add_header Cache-Control "public, immutable";
    }`
      : `    location / {
        proxy_pass http://127.0.0.1:${cfg.port};
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }`;

    return {
      path: "/etc/nginx/sites-available/app (di STB Armbian)",
      code: `server {
    listen 80;
    listen [::]:80;
    server_name ${cfg.fqdn};

    gzip on;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml;

    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;

${locationBlock}
}`
    };
  }

  if (tab === "agyrules") {
    return {
      path: ".agents/rules/stb-infra.md (Workspace Proyek Anda)",
      code: `# Aturan Infrastruktur STB Armbian (Orkestrator Google Antigravity)

- Target server: STB bekas Armbian Linux (ARM64 / aarch64, RAM ~2GB, storage MicroSD/eMMC hemat tulis).
- Akses remote: Gunakan SSH alias \`stb-prod\` (user \`${cfg.user}\` ke ${cfg.ip}).
- Domain publik: https://${cfg.fqdn} melalui Cloudflare Tunnel (\`cloudflared\`) -> Nginx lokal port 80.
- Stack proyek: ${cfg.stack} (port aplikasi lokal: ${cfg.port}).
- Batasan wajib:
  1. JANGAN menjalankan build berat (npm install besar / kompilasi Docker berat) di dalam STB bila bisa dibangun/divalidasi di lokal terlebih dahulu.
  2. Gunakan file statis ringan atau SQLite alih-alih database berat seperti MySQL/PostgreSQL kecuali diminta eksplisit.
  3. Setiap kali deploy ke \`/var/www/app\`, wajib jalankan \`ssh stb-prod 'sudo nginx -t && sudo systemctl reload nginx'\` dan verifikasi \`curl -I https://${cfg.fqdn}\`.`
    };
  }

  const stackDescMap = {
    static: "Website statis modern berbasis HTML + CSS + Vanilla JS tanpa dependensi berat",
    node: `Aplikasi fullstack ringan Node.js + SQLite yang berjalan di port ${cfg.port} via systemd`,
    python: `Aplikasi web/API Python FastAPI atau Flask + SQLite yang berjalan di port ${cfg.port} via systemd`,
    docker: `Aplikasi containerized Docker Compose ARM64 ringan yang mengekspos port ${cfg.port}`
  };

  return {
    path: "Master Prompt untuk Google Antigravity (CLI agy / IDE Agent)",
    code: `Bertindaklah sebagai orkestrator Fullstack & DevOps untuk proyek ini.
Baca aturan infrastruktur pada .agents/rules/stb-infra.md sebelum bekerja.

Tujuan:
1. Bangun ${stackDescMap[cfg.stack]} yang responsif, cepat, dan aman.
2. Uji aplikasi secara lokal terlebih dahulu dan pastikan bebas error sintaks.
3. Siapkan skrip/perintah deploy aman ke server STB Armbian melalui SSH alias \`stb-prod\`:
   - Sinkronkan file ke /var/www/app menggunakan rsync.
   - Pastikan Nginx virtual host untuk ${cfg.fqdn} valid (\`sudo nginx -t\`) lalu reload.
   - Jika memakai backend port ${cfg.port}, buat dan aktifkan systemd service agar auto-restart.
4. Verifikasi status \`nginx\` dan \`cloudflared\` di \`stb-prod\`, lalu cek endpoint publik https://${cfg.fqdn} dengan curl.

Gunakan Planning Mode terlebih dahulu dan tampilkan ringkasan langkah sebelum melakukan perubahan di server produksi.`
  };
}

function updateGenerator() {
  const cfg = getGenInputs();
  const data = buildGeneratorContent(activeGenTab, cfg);
  document.getElementById("genFilePath").textContent = data.path;
  document.getElementById("genOutput").textContent = data.code;
}

function initGenerator() {
  ["genDomain", "genSubdomain", "genIp", "genUser", "genPort", "genStack"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateGenerator);
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeGenTab = btn.dataset.tab;
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
      updateGenerator();
    });
  });

  document.getElementById("copyGenBtn").addEventListener("click", () => {
    copyText(document.getElementById("genOutput").textContent, "Kode konfigurasi");
  });

  updateGenerator();
}

// Progress & Tutorial Phases
function getTotalSteps() {
  return PHASES_DATA.reduce((acc, p) => acc + p.steps.length, 0);
}

function updateProgressUI() {
  const total = getTotalSteps();
  const done = completedSteps.size;
  const pct = total ? Math.round((done / total) * 100) : 0;

  document.getElementById("topProgressText").textContent = `${pct}%`;
  document.getElementById("topProgressFill").style.width = `${pct}%`;
  document.getElementById("sidebarProgressCount").textContent = `${done} / ${total} Langkah`;
  document.getElementById("sidebarProgressFill").style.width = `${pct}%`;

  renderPhaseNav();
}

function renderPhaseNav() {
  const nav = document.getElementById("phaseNavList");
  nav.innerHTML = PHASES_DATA.map((phase) => {
    const doneCount = phase.steps.filter((s) => completedSteps.has(s.id)).length;
    const allDone = doneCount === phase.steps.length;
    return `
      <a href="#${phase.id}" class="phase-nav-item">
        <span>${escapeHtml(phase.kicker.split("•")[0].trim())}: ${escapeHtml(phase.title.split("&")[0].slice(0, 22))}</span>
        <span class="phase-nav-badge ${allDone ? "complete" : ""}">${doneCount}/${phase.steps.length}</span>
      </a>
    `;
  }).join("");
}

function renderPhases() {
  const query = (document.getElementById("searchInput").value || "").trim().toLowerCase();
  const statusFilter = document.getElementById("statusFilter").value;
  const container = document.getElementById("phasesContainer");
  const summaryEl = document.getElementById("searchSummary");

  let matchedCount = 0;

  const html = PHASES_DATA.map((phase) => {
    const visibleSteps = phase.steps.filter((step) => {
      const isDone = completedSteps.has(step.id);
      if (statusFilter === "done" && !isDone) return false;
      if (statusFilter === "todo" && isDone) return false;

      if (!query) return true;
      const haystack = [
        phase.title,
        phase.intro,
        step.id,
        step.title,
        step.why,
        ...(step.details || []),
        step.cmd || "",
        step.calloutText || ""
      ].join(" ").toLowerCase();
      return haystack.includes(query);
    });

    if (visibleSteps.length === 0) return "";
    matchedCount += visibleSteps.length;

    const doneInPhase = phase.steps.filter((s) => completedSteps.has(s.id)).length;
    const phaseComplete = doneInPhase === phase.steps.length;
    const isExpanded = query.length > 0 || statusFilter !== "all" || openPhases.has(phase.id);

    const stepsHtml = visibleSteps.map((step) => {
      const isDone = completedSteps.has(step.id);
      const cmdHtml = step.cmd ? `
        <div class="cmd-block">
          <div class="cmd-top">
            <span>${escapeHtml(step.cmdLabel || "Perintah Terminal")}</span>
            <button class="btn-copy step-copy-btn" data-step="${escapeHtml(step.id)}" type="button">Salin</button>
          </div>
          <pre><code>${escapeHtml(step.cmd)}</code></pre>
        </div>
      ` : "";

      const calloutHtml = step.calloutText ? `
        <div class="callout ${escapeHtml(step.calloutType || "")}">
          ${escapeHtml(step.calloutText)}
        </div>
      ` : "";

      return `
        <article class="step-card ${isDone ? "completed" : ""}" id="step-${escapeHtml(step.id)}">
          <div class="step-top">
            <label class="step-check-label">
              <input type="checkbox" class="step-checkbox" data-step="${escapeHtml(step.id)}" ${isDone ? "checked" : ""} />
              <span class="step-title-text">Langkah ${escapeHtml(step.id)}: ${escapeHtml(step.title)}</span>
            </label>
          </div>
          <p class="step-why"><strong>Kenapa ini penting:</strong> ${escapeHtml(step.why)}</p>
          <ul class="step-details">
            ${(step.details || []).map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
          </ul>
          ${cmdHtml}
          ${calloutHtml}
        </article>
      `;
    }).join("");

    return `
      <div class="phase-card" id="${phase.id}">
        <button class="phase-header" data-phase="${phase.id}" type="button" aria-expanded="${isExpanded}">
          <div class="phase-title-wrap">
            <span class="phase-kicker">${escapeHtml(phase.kicker)} • Estimasi ${escapeHtml(phase.duration)}</span>
            <span class="phase-title">${escapeHtml(phase.title)}</span>
          </div>
          <div class="phase-meta">
            <span class="phase-pill ${phaseComplete ? "done" : ""}">${doneInPhase}/${phase.steps.length} Selesai</span>
            <span>${isExpanded ? "▾" : "▸"}</span>
          </div>
        </button>
        <div class="phase-body ${isExpanded ? "" : "hidden"}">
          <p class="phase-intro">${escapeHtml(phase.intro)}</p>
          ${stepsHtml}
        </div>
      </div>
    `;
  }).join("");

  container.innerHTML = html || `<div class="card"><p class="muted">Tidak ada langkah yang cocok dengan filter atau pencarian "<strong>${escapeHtml(query)}</strong>".</p></div>`;

  if (query || statusFilter !== "all") {
    summaryEl.classList.remove("hidden");
    summaryEl.textContent = `Menampilkan ${matchedCount} langkah yang cocok.`;
  } else {
    summaryEl.classList.add("hidden");
  }
}

function initPhasesEvents() {
  const container = document.getElementById("phasesContainer");

  container.addEventListener("click", (e) => {
    const headerBtn = e.target.closest(".phase-header");
    if (headerBtn) {
      const pid = headerBtn.dataset.phase;
      if (openPhases.has(pid)) openPhases.delete(pid);
      else openPhases.add(pid);
      saveJSON(STORAGE_KEYS.openPhases, [...openPhases]);
      renderPhases();
      return;
    }

    const copyBtn = e.target.closest(".step-copy-btn");
    if (copyBtn) {
      const sid = copyBtn.dataset.step;
      for (const p of PHASES_DATA) {
        const found = p.steps.find((s) => s.id === sid);
        if (found && found.cmd) {
          copyText(found.cmd, `Perintah Langkah ${sid}`);
          break;
        }
      }
    }
  });

  container.addEventListener("change", (e) => {
    if (e.target.classList.contains("step-checkbox")) {
      const sid = e.target.dataset.step;
      if (e.target.checked) completedSteps.add(sid);
      else completedSteps.delete(sid);
      saveJSON(STORAGE_KEYS.completed, [...completedSteps]);
      updateProgressUI();
      renderPhases();
    }
  });

  const searchInput = document.getElementById("searchInput");
  const clearBtn = document.getElementById("clearSearchBtn");
  searchInput.addEventListener("input", () => {
    clearBtn.classList.toggle("hidden", searchInput.value.length === 0);
    renderPhases();
  });

  clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    clearBtn.classList.add("hidden");
    renderPhases();
  });

  document.getElementById("statusFilter").addEventListener("change", renderPhases);

  document.getElementById("expandAllBtn").addEventListener("click", () => {
    PHASES_DATA.forEach((p) => openPhases.add(p.id));
    saveJSON(STORAGE_KEYS.openPhases, [...openPhases]);
    renderPhases();
  });

  document.getElementById("collapseAllBtn").addEventListener("click", () => {
    openPhases.clear();
    saveJSON(STORAGE_KEYS.openPhases, []);
    renderPhases();
  });

  document.getElementById("resetProgressBtn").addEventListener("click", () => {
    if (confirm("Reset semua centang progres langkah dan checklist go-live?")) {
      completedSteps.clear();
      readinessChecks.clear();
      saveJSON(STORAGE_KEYS.completed, []);
      saveJSON(STORAGE_KEYS.readiness, []);
      updateProgressUI();
      renderPhases();
      renderReadiness();
      showToast("Progres berhasil direset.");
    }
  });
}

// FAQ & Readiness
function renderFaq() {
  const container = document.getElementById("faqContainer");
  container.innerHTML = FAQ_DATA.map((item, idx) => `
    <div class="faq-item">
      <button class="faq-btn" data-faq="${idx}" type="button">
        <span>${escapeHtml(item.q)}</span>
        <span>+</span>
      </button>
      <div class="faq-body hidden">${escapeHtml(item.a)}</div>
    </div>
  `).join("");

  container.addEventListener("click", (e) => {
    const btn = e.target.closest(".faq-btn");
    if (!btn) return;
    const body = btn.nextElementSibling;
    const isHidden = body.classList.contains("hidden");
    body.classList.toggle("hidden", !isHidden);
    btn.lastElementChild.textContent = isHidden ? "−" : "+";
  });
}

function renderReadiness() {
  const list = document.getElementById("readinessList");
  list.innerHTML = READINESS_DATA.map((item) => `
    <label class="readiness-item">
      <input type="checkbox" data-rid="${item.id}" ${readinessChecks.has(item.id) ? "checked" : ""} />
      <span>${escapeHtml(item.text)}</span>
    </label>
  `).join("");
}

function initReadiness() {
  const list = document.getElementById("readinessList");
  list.addEventListener("change", (e) => {
    const rid = e.target.dataset.rid;
    if (!rid) return;
    if (e.target.checked) readinessChecks.add(rid);
    else readinessChecks.delete(rid);
    saveJSON(STORAGE_KEYS.readiness, [...readinessChecks]);
  });
  renderReadiness();
}

// Boot
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initSidebar();
  initArchitecture();
  initCalculator();
  initGenerator();
  updateProgressUI();
  renderPhases();
  initPhasesEvents();
  renderFaq();
  initReadiness();
});

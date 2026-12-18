# LvaraS&D — ERP Sales & Distribution (PWA + SQLite)

![LvaraS&D Thumbnail Banner](public/assets/lvarasnd-thumbnail-1920x720.png)

**LvaraS&D** adalah aplikasi web **ERP Sales & Distribution (Progressive Web App)** berbahasa Indonesia dengan desain *Retro Pixel-Art Forest Sage*, penyimpanan **SQLite** (`data/lvarasnd.db`) + cache **Offline-First (`localStorage` & Service Worker)**, parser pesanan otomatis berbasis AI, dasbor analitik mendalam, serta ekspor laporan **Excel (`.xlsx`)** dan **PDF (`.pdf`)** dengan **Custom Kop & Logo Perusahaan**.

---

## Fitur Utama

1. **AI Sales & Distribution Prompt Bar**
   Ketik pesanan dalam bahasa Indonesia natural (contoh: *"Order 30 dus dari Toko Sumber Rejeki kirim ke Malang"*) untuk membuat draf **Sales Order (SO)** & **Delivery Order (DO)** otomatis. Mendukung Gemini API (`/api/parse-order`) maupun parser lokal saat mode offline.
2. **Manajemen Sales Order & Surat Jalan (DO)**
   Pembuatan SO/DO baru, perhitungan subtotal dan diskon otomatis, pelacakan status (`Order Baru` → `Diproses Gudang` → `Dalam Pengiriman` → `Terkirim / Lunas` → `Retur / Batal`), serta pratinjau cetak Surat Jalan berkop surat.
3. **Database Outlet & Plafon Kredit**
   Manajemen toko/distributor per wilayah (`Jabodetabek`, `Jawa Barat`, `Jawa Tengah`, `Jawa Timur`), monitoring pemakaian kredit, dan riwayat transaksi outlet.
4. **Analitik Sales & Distribution (6 Modul)**
   - 6 KPI Cards (`Total Omzet`, `Total Sales Order`, `OTD %`, `AOV`, `Outlet Aktif`, `Tingkat Retur %`).
   - Grafik SVG **Tren Omzet vs Target Bulanan**.
   - **Distribution & Order Pipeline Funnel**.
   - **Performa Distribusi per Wilayah**.
   - **Leaderboard Outlet & Salesman**.
   - **Analisis Produk Terlaris vs Retur Tertinggi**.
5. **Custom Kop & Logo Laporan (Live Preview A4)**
   Upload logo perusahaan (disimpan Base64), atur alamat, kontak, NPWP, dan tanda tangan penanggung jawab PDF.
6. **Export Excel (`.xlsx`) & PDF (`.pdf`) Berkop Surat**
   Ekspor multi-sheet Excel (`Sales_Order`, `Distribusi_Wilayah`, `Analitik_Outlet`, dan `Audit_Log` khusus Super Admin) serta dokumen PDF profesional lengkap dengan logo, kop surat ganda, tabel hijau, dan blok tanda tangan.
7. **Sistem 2 Role (Admin & Super Admin) + SQLite + PWA**
   Sinkronisasi otomatis ke database **SQLite** (`data/lvarasnd.db`) melalui API `/api/erp` dan tetap berjalan saat offline menggunakan `localStorage` + Service Worker.
8. **Tampilan Asset (`/tampilan-asset` & Tab Tampilan Asset)**
   Galeri khusus berisi Logo 1:1 (`1024×1024` PNG), Thumbnail Landscape (`1920×720` PNG), serta screenshot seluruh tampilan fitur aplikasi yang dapat dilihat dan diunduh langsung.

---

## Prasyarat Sistem

- **Node.js `>= 22.0.0`** *(wajib untuk dukungan modul bawaan `node:sqlite` tanpa kompilasi native C++)*
- **npm `>= 10.x`** (atau `bun`)
- Koneksi internet opsional untuk fitur Gemini AI Prompt Bar *(fitur lainnya tetap berjalan offline dengan SQLite lokal / `localStorage`)*

---

## Cara Instalasi & Menjalankan (How to Install)

### 1. Kloning atau Unduh Proyek

```bash
git clone <url-repository-anda>
cd lvarasnd-erp
```

### 2. Instal Dependensi

```bash
npm install
```

Paket utama yang digunakan:
- `next`, `react`, `react-dom` (Next.js App Router + TypeScript)
- `tailwindcss`, `lucide-react`, `motion`
- `xlsx` (SheetJS export Excel `.xlsx`)
- `jspdf` & `jspdf-autotable` (export PDF `.pdf`)
- `@google/genai` (server-side AI Order Parser)
- `node:sqlite` (bawaan Node.js v22+ untuk database SQLite)

### 3. Konfigurasi Variabel Lingkungan (`.env.local`)

Salin file `.env.example` menjadi `.env.local` dan isi kunci API Gemini jika ingin mengaktifkan parsing AI di server:

```bash
cp .env.example .env.local
```

Isi `.env.local`:

```env
GEMINI_API_KEY="MASUKKAN_GEMINI_API_KEY_ANDA"
APP_URL="http://localhost:3000"
```

> Catatan: Jika `GEMINI_API_KEY` belum diisi atau perangkat sedang offline, aplikasi tetap menyediakan **Parser Lokal (Mode Offline)** sehingga pembuatan draf SO tetap berfungsi.

### 4. Inisialisasi Database SQLite (`data/lvarasnd.db`)

Database SQLite dibuat dan diisi data awal (*auto-seed*) secara **otomatis** saat endpoint `/api/erp` atau halaman `/tampilan-asset` pertama kali diakses. File database akan tersimpan di:

```text
data/lvarasnd.db
```

Tabel yang dibuat otomatis di SQLite:
- `users` — Akun Admin & Super Admin
- `customers` — Database Outlet / Pelanggan
- `products` — Katalog SKU Produk
- `sales_orders` — Seluruh transaksi Sales Order & Delivery Order
- `kop_config` — Konfigurasi Custom Kop, Logo Base64, dan Tanda Tangan
- `target_config` — Target Omzet Bulanan, Target Wilayah, dan Batas Diskon Admin
- `audit_logs` — Jejak Audit Aktivitas Sistem

### 5. Jalankan Mode Pengembangan (Development)

```bash
npm run dev
```

Buka browser dan kunjungi:
- Aplikasi Utama: `http://localhost:3000`
- Halaman Tampilan Asset: `http://localhost:3000/tampilan-asset`

### 6. Build & Jalankan Mode Produksi (Production)

```bash
npm run build
npm run start
```

---

## Cara Instalasi Aplikasi Sebagai PWA (Desktop & Mobile)

1. **Chrome / Edge (Desktop):** Klik tombol **"Install Aplikasi (PWA)"** di bilah navigasi kanan atas atau klik ikon instalasi di sisi kanan address bar.
2. **Android (Chrome):** Buka aplikasi lalu ketuk **"Install Aplikasi (PWA)"** atau menu titik tiga (`⋮`) → **Tambahkan ke layar utama / Install app**.
3. **iPhone / iPad (Safari):** Ketuk tombol **Bagikan (Share)** di bilah bawah Safari → pilih **Tambah ke Layar Utama (Add to Home Screen)** → **Tambah**.

---

## Akun Demo (Role Switcher)

| Role | Email | PIN | Hak Akses Utama |
| :--- | :--- | :--- | :--- |
| **Admin S&D** | `admin@lvarasnd.id` | `1111` | Input SO, update status pengiriman/DO, kelola outlet, lihat analitik, export Excel/PDF berkop |
| **Super Admin** | `superadmin@lvarasnd.id` | `9999` | Semua akses Admin + edit **Kop & Logo**, atur target & batas diskon, setujui retur/batal, hapus master data, kelola user, lihat **Audit Log**, dan **Reset Data Demo** |

---

## Daftar Aset Gambar (`public/assets/`)

Seluruh aset PNG tersedia di folder `public/assets/` dan dapat dilihat langsung melalui menu **Tampilan Asset** di aplikasi atau halaman `/tampilan-asset`:

- `public/assets/lvarasnd-logo-1x1.png` — Logo & nama brand rasio **1:1** (`1024 × 1024 px`)
- `public/assets/lvarasnd-thumbnail-1920x720.png` — Thumbnail landscape **1920 × 720 px** lengkap dengan ringkasan fitur
- `public/assets/01-beranda-hero.png` — Tampilan Beranda & AI Prompt Bar
- `public/assets/02-ai-draft-order.png` — Draf Sales Order Otomatis dari AI
- `public/assets/03-sales-order.png` — Manajemen Sales Order & Surat Jalan
- `public/assets/04-outlet-pelanggan.png` — Database Outlet & Plafon Kredit
- `public/assets/05-analitik-sd.png` — Dasbor Analitik Sales & Distribution
- `public/assets/06-kop-logo.png` — Pengaturan Custom Kop & Logo Laporan
- `public/assets/07-super-admin.png` — Panel Super Admin, Target & Audit Log

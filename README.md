# LvaraS&D — ERP Sales & Distribution PWA (Next.js)

Aplikasi **Sales & Distribution ERP** berbahasa Indonesia berbasis **Next.js (TypeScript)**, **Tailwind CSS**, dan **PWA (Progressive Web App)** dengan antarmuka **Retro Pixel-Art Forest Sage**, hak akses **Admin & Super Admin**, analitik penjualan & distribusi mendalam, **pengaturan Custom Kop & Logo Laporan**, serta fitur **Export Excel (`.xlsx`)** dan **Export PDF (`.pdf`)**.

## Fitur Utama
* **Dukungan PWA (Installable):** Dapat dipasang di ponsel Android/iOS maupun desktop melalui `manifest.json` dan menyimpan data secara lokal (*offline-ready*).
* **2 Level User (RBAC):**
  * **Admin (`admin@lvarasnd.id` / PIN `1111`):** Input *Sales Order*, update status pengiriman, data pelanggan, analitik, dan export laporan ber-kop resmi.
  * **Super Admin (`superadmin@lvarasnd.id` / PIN `9999`):** Akses penuh termasuk ubah **Custom Kop & Logo Laporan**, atur target/diskon, approval retur, manajemen user, dan *Audit Log*.
* **Custom Kop & Logo Laporan:** Unggah logo perusahaan, atur nama instansi, alamat, kontak, NPWP, dan kolom tanda tangan dengan pratinjau langsung yang otomatis terpasang di PDF dan header Excel.
* **AI Sales Prompt Bar:** Buat draf pesanan otomatis dari kalimat bahasa sehari-hari.
* **Analitik Lengkap:** Omzet vs target, *pipeline funnel*, distribusi per wilayah, *leaderboard* outlet & salesman, serta analisis retur.
* **Export Multi-Format:** Unduh laporan ke **Excel (`.xlsx`)** multi-sheet dan **PDF (`.pdf`)** ber-kop & logo siap cetak.

## Prasyarat Sistem
* **Node.js** versi `18.18` atau terbaru.
* **NPM** dan browser modern.

## Cara Instalasi & Menjalankan

### 1. Buat Proyek Next.js Baru
```bash
npx create-next-app@latest lvarasnd --typescript --tailwind --eslint --app --src-dir
cd lvarasnd
```

### 2. Install Paket Pendukung
```bash
npm install lucide-react xlsx jspdf jspdf-autotable
```

### 3. Tambahkan Konfigurasi PWA (`public/manifest.json`)
Buat file `public/manifest.json`:
```json
{
  "name": "LvaraS&D — ERP Sales & Distribution",
  "short_name": "LvaraS&D",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#F7F9F7",
  "theme_color": "#15803D",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```
Tautkan `manifest: "/manifest.json"` di metadata `src/app/layout.tsx`.

### 4. Tambahkan Font & CSS Micro-Grid
* Muat Google Fonts **`Pixelify Sans`** dan **`Plus Jakarta Sans`** di `src/app/layout.tsx` menggunakan `next/font/google`.
* Tambahkan kelas latar belakang di `src/app/globals.css`:
```css
.bg-pixel-grid {
  background-color: #F7F9F7;
  background-image:
    linear-gradient(to right, rgba(20, 40, 29, 0.04) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(20, 40, 29, 0.04) 1px, transparent 1px);
  background-size: 20px 20px;
}

.pixelated {
  image-rendering: pixelated;
}
```

### 5. Jalankan Aplikasi
```bash
npm run dev
```
Buka `http://localhost:3000` di browser Anda.

### 6. Build untuk Produksi
```bash
npm run build
npm run start
```

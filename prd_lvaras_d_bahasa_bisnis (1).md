# Product Requirements Document (PRD)
## LvaraS&D — Aplikasi ERP Penjualan & Distribusi (PWA)

* **Nama Produk:** LvaraS&D
* **Versi Dokumen:** 1.0
* **Bahasa Aplikasi:** Bahasa Indonesia
* **Platform:** Web & Progressive Web App (bisa dipasang di HP Android/iOS dan Komputer)

---

## 1. Ringkasan Produk
**LvaraS&D** adalah aplikasi manajemen penjualan dan distribusi (*Sales & Distribution ERP*) yang membantu tim sales mencatat pesanan pelanggan secara cepat, memantau pengiriman barang ke berbagai wilayah hingga tiba di tujuan, serta membaca performa bisnis melalui dasbor analitik yang lengkap.

Dilengkapi fitur **Custom Kop & Logo Laporan**, setiap dokumen laporan PDF maupun Excel yang diunduh otomatis menampilkan logo resmi perusahaan, alamat, kontak, dan kolom tanda tangan penanggung jawab. Karena dibangun sebagai **PWA (Progressive Web App)**, tim dapat memasang **LvaraS&D** di layar utama ponsel atau komputer.

---

## 2. Masalah Bisnis yang Diselesaikan
1. **Pesanan tercecer & terlambat dikirim:** Order dari pelanggan sering terlambat diteruskan ke bagian pengiriman.
2. **Status distribusi tidak transparan:** Admin dan pimpinan sulit melacak mana pesanan yang sedang diproses, dalam perjalanan, atau sudah diterima.
3. **Sulit mengukur performa wilayah & sales:** Tanpa analitik terpusat, sulit mengetahui area distribusi paling menguntungkan dan outlet paling aktif.
4. **Pembuatan laporan resmi memakan waktu:** Tim harus menambahkan logo, alamat perusahaan, dan tanda tangan secara manual di file Excel/PDF.
5. **Kurangnya kontrol akses:** Risiko perubahan diskon, pembatalan order, atau penghapusan data pelanggan tanpa persetujuan pimpinan.

---

## 3. Peran Pengguna & Hak Akses (2 Level User)

| Aktivitas / Hak Akses | Admin S&D | Super Admin |
| :--- | :---: | :---: |
| Mencatat pesanan baru (*Sales Order*) | ✅ | ✅ |
| Memperbarui status pengiriman / surat jalan | ✅ | ✅ |
| Mengelola data pelanggan / outlet | ✅ | ✅ |
| Melihat Dashboard Analitik penjualan & distribusi | ✅ | ✅ |
| Mengunduh laporan Excel & PDF ber-kop & logo resmi | ✅ | ✅ |
| Mengatur & mengubah **Custom Kop & Logo Laporan** | ❌ (Lihat saja) | ✅ |
| Mengatur target penjualan & batas diskon | ❌ | ✅ |
| Menyetujui pembatalan order / retur | ❌ | ✅ |
| Menghapus master pelanggan & produk | ❌ | ✅ |
| Mengelola akun pengguna (Admin & Super Admin) | ❌ | ✅ |
| Melihat riwayat aktivitas lengkap (*Audit Log*) | ❌ | ✅ |

---

## 4. Fitur Utama & Analitik
* **Asisten Pencatatan Pintar (AI Prompt Bar):** Ketik pesanan dalam bahasa sehari-hari untuk membuat draf *Sales Order* secara otomatis.
* **Dashboard Analitik Penjualan & Distribusi:** Omzet vs target, *Order Pipeline Funnel*, performa distribusi per wilayah, *leaderboard* outlet & salesman, serta analisis produk terlaris vs retur.
* **Pengaturan Custom Kop & Logo Laporan:** Unggah logo perusahaan, isi nama usaha, alamat, kontak, NPWP, dan kolom tanda tangan dengan pratinjau langsung (*live preview*).
* **Export Laporan Instan:** Unduh ke **Excel (`.xlsx`)** multi-lembar dan **PDF (`.pdf`)** resmi ber-kop & logo siap cetak.

---

## 5. Ukuran Keberhasilan Produk
* Waktu pencatatan satu pesanan pelanggan turun menjadi **di bawah 30 detik**.
* Tingkat pengiriman tepat waktu (**On-Time Delivery**) meningkat menjadi **≥ 95%**.
* Penyusunan laporan mingguan/bulanan ber-kop & logo resmi selesai dalam **kurang dari 3 menit**.
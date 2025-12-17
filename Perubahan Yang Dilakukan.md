# Changelog — 2025-12-14

## Ringkasan
- Fokus pada perbaikan halaman laporan admin: format tanggal filter, validasi input, normalisasi tanggal di server, dan rendering grafik Chart.js yang lebih tahan error.
- Tambahan fallback untuk grafik agar tidak blank saat data kosong atau CDN gagal dimuat.

## Perubahan Detail

### Laporan Admin (Filters & Tanggal)
- Ubah input filter `Start Date` dan `End Date` ke format teks `DD/MM/YYYY` dengan validasi pola dan auto-format saat mengetik.
  - View: `views/admin/report.ejs:14-18, 20-27`
  - Pola HTML: `^\d{2}/\d{2}/\d{4}$` dan `title="Format: DD/MM/YYYY"`
  - Auto-format: hanya angka, otomatis menyisipkan `/` menjadi `DD/MM/YYYY`
  - Invalid feedback: menambah `is-invalid` bila format tidak sesuai dan menampilkan pesan

- Normalisasi tanggal di server dari `DD/MM/YYYY` ke ISO `YYYY-MM-DD` untuk query SQL; sekaligus menyediakan nilai tampilan `DD/MM/YYYY` ke view.
  - Controller: `controllers/ReportController.js:9-16` (normalisasi input), `controllers/ReportController.js:17-24` (format tampilan), `controllers/ReportController.js:106-115` (render variabel tampilan)

### Grafik Penjualan (Chart.js)
- Label tanggal grafik dari SQL menggunakan `DD/MM/YYYY` agar konsisten dan mudah dibaca.
  - Query: `controllers/ReportController.js:91-97` (`DATE_FORMAT(transaction_date, '%d/%m/%Y')`, group/order by `DATE(transaction_date)`)
- Fallback grafik saat data kosong: memaksa `labels = ['No Data']` dan `data = [0]` agar canvas tidak blank.
  - Controller: `controllers/ReportController.js:101-104`
- Render grafik yang tahan terhadap CDN terlambat/gagal: memuat Chart.js secara dinamis bila `Chart` undefined, lalu merender; jika gagal, menampilkan teks “Gagal memuat grafik”.
  - View: `views/admin/report.ejs:126-168`
- Penyesuaian opsi grafik:
  - `maintainAspectRatio: false` agar mengikuti tinggi card
  - `pointRadius` dan `pointHoverRadius` untuk memperjelas titik data
  - Format sumbu Y: prefix `Rp` dengan `toLocaleString('id-ID')`

### Tampilan Tanggal di Tabel Transaksi
- Tetap menggunakan `moment` untuk menampilkan `DD/MM/YY HH:mm` di tabel detail transaksi.
  - View: `views/admin/report.ejs:99`
- `moment` tersedia di semua view via `res.locals.moment` yang diset di server.
  - Server: `server.js:90-92`

### Navigasi Admin & Customer
- Sidebar Admin berbasis role:
  - `Dashboard` selalu tersedia (`/admin`)
  - `Transactions` selalu tersedia (`/transactions`) di `views/layouts/dashboard-start.ejs:49-53`
  - `Menu Management` dan `Reports` hanya untuk admin/lecturer di `views/layouts/dashboard-start.ejs:41-47, 55-61`
  - `Online Orders` dan `Reservations` hanya admin di `views/layouts/dashboard-start.ejs:63-74`
- Dropdown User Admin mengikuti role:
  - Menampilkan tautan sesuai role di `views/layouts/dashboard-start.ejs:130-141, 132-139`
- Toolbar header aman:
  - `headerButtons` hanya dirender jika bebas dari `<script>`, `on*=` dan `javascript:` di `views/layouts/dashboard-start.ejs:103-109`
- Breadcrumb konsisten:
  - Tambah breadcrumb aktif sesuai halaman di `views/layouts/dashboard-start.ejs:146-151`
- Navbar Customer aman:
  - Logout via `POST` dengan CSRF token di `views/layouts/customer-start.ejs:93-99`
  - Badge keranjang tampil kondisional di `views/layouts/customer-start.ejs:47-48`

## Rute & Akses
- Halaman laporan: `/admin/reports` dilindungi oleh guard `isLecturer`.
  - Route: `routes/admin.js:24`
- Akses admin-only:
  - `online-orders` dan `reservations` di `routes/admin.js:27-35`
- Rute transaksi:
  - Proteksi login dan endpoint utama di `routes/transaction.js:7-13`

## Keamanan & Sesi
- CSRF proteksi untuk `POST/PUT/DELETE`:
  - Validasi token dari body `_csrf` atau header `X-CSRF-Token` di `server.js:96-106` dan admin server `server.js:230-240`.
  - Token disediakan ke view via `res.locals.csrfToken` di `server.js:92` dan `server.js:226`.
- Fingerprinting sesi sederhana:
  - Cek perubahan `User-Agent`; saat mismatch, sesi diregenerasi dan user diminta login ulang di `server.js:66-77`.
- Variabel global untuk view:
  - `success_msg`, `error_msg`, `user`, `moment` diekspos di `server.js:88-93`.
- Fitur dev-only (tidak aktif di production):
  - Reset password akun demo saat `NODE_ENV !== 'production'` di `server.js:184-191`.
- SSE untuk reservasi (realtime):
  - Broadcaster dan endpoint event di `server.js:148-172`.

## Dampak UX
- Pengguna mengisi tanggal dengan format yang jelas `DD/MM/YYYY` (hari di depan, bulan di tengah), dibantu auto-format saat mengetik.
- Grafik tidak lagi blank: selalu menampilkan sumbu dan placeholder saat data kosong; bila CDN terblokir, muncul pesan yang informatif.

## Cara Uji Cepat
- Login sebagai admin/lecturer, buka `http://localhost:3001/admin/reports`.
- Isi `Start Date`/`End Date` dengan `DD/MM/YYYY` (contoh: `01/12/2025`) dan klik Filter.
- Periksa:
  - Tidak ada tooltip “Please match the requested format” saat format benar.
  - Grafik menampilkan label tanggal `DD/MM/YYYY` dan garis pendapatan harian.
  - Jika rentang kosong: grafik tetap muncul dengan label “No Data” dan nilai 0.

## Catatan
- Input tanggal menggunakan `type="text"` agar fleksibel mengikuti `DD/MM/YYYY`; tidak ada native date picker. Bila diperlukan, bisa ditambahkan datepicker library (mis. flatpickr) dengan format `d/m/Y`.

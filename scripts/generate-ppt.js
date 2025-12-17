const PptxGenJS = require('pptxgenjs');
const pptx = new PptxGenJS();

function slide(title, points) {
  const s = pptx.addSlide();
  s.addText(title, { x: 0.5, y: 0.5, fontSize: 28, bold: true });
  const items = points.map((t) => ({ text: t }));
  s.addText(items, { x: 0.7, y: 1.2, w: 9, h: 5, fontSize: 18, bullet: true, lineSpacing: 24 });
}

slide('High-Tech Kuliner – Sistem Manajemen Ayam Geprek Arema', [
  'Aplikasi web untuk pemesanan online, keranjang, checkout, reservasi, dan admin',
  'Stack: Node.js, Express, EJS, MySQL, Bootstrap',
  'Auth & session: express-session + MySQL store',
  'UI dinamis: EJS templating dan Bootstrap komponen',
]);

slide('Arsitektur & Struktur Proyek', [
  'Server Express: `server.js` (middleware, session, views, routes)',
  'Konfigurasi DB: `config/database.js` (pool MySQL, init tabel online orders)',
  'Routing: `routes/*.js` memetakan fitur ke controller',
  'Controller: `controllers/*.js` berisi logika bisnis',
  'Views: `views/**/*.ejs` untuk UI pelanggan dan admin',
]);

slide('Flow Express & Session', [
  'Init session & store: `server.js:40-51` (express-mysql-session)',
  'Variabel global: `server.js:57-74` (flash, user, moment)',
  'Static assets & view engine: `server.js:37`, `server.js:76-79`',
  'SSE reservasi: `server.js:101-126` untuk notifikasi real-time',
]);

slide('Routing Pelanggan', [
  'Menu: `routes/customer.js:7` → `controllers/CustomerController.menu`',
  'Tambah ke keranjang: `routes/customer.js:8` → `addToCart`',
  'Keranjang & Checkout: `routes/customer.js:9-11` → `viewCart`, `checkout`',
  'Pesanan & Reservasi: `routes/customer.js:12, 18-23` → `myOrders`, `reserve`, `myReservations`',
]);

slide('CustomerController – Menu & UI', [
  'Ambil menu tersedia: `controllers/CustomerController.js:12`',
  'Hitung `cartCount` dan `cartTotal` dari session',
  'Render `views/customer/order.ejs` dengan layout `customer-start`',
  'Kategori & badge promo/bestseller untuk pengalaman pengguna',
]);

slide('Keranjang & Checkout', [
  'Lihat keranjang: `controllers/CustomerController.js:353` (total & cartCount)',
  'Checkout transaksi: `controllers/CustomerController.js` (INSERT ke `online_orders` & `online_order_items`)',
  'Snapshot checkout & kosongkan keranjang setelah commit',
  'Render `views/customer/checkout.ejs` setelah sukses',
]);

slide('Reservasi Meja', [
  'Form reservasi: `views/customer/reserve.ejs` dengan Bootstrap',
  'Submit & simpan: `controllers/CustomerController.js:533-587` buat tabel `reservations` bila belum ada',
  'List reservasi saya: `controllers/CustomerController.js:588-656` + timeline status',
  'Admin kendali: `controllers/AdminReservationController.js:1-59` (index & update status)',
]);

slide('Panel Admin', [
  'Dashboard: `controllers/DashboardController.js:1-69` dengan statistik & grafik',
  'Kelola menu: `routes/admin.js:13-21` (CRUD dengan upload gambar)',
  'Laporan transaksi: `controllers/ReportController.js:1-116` dengan filter',
  'Online orders: `controllers/AdminOnlineOrderController.js:31-69` (approve/reject & detail item)',
]);

slide('Skema Database', [
  'Core: `users`, `menus`, `transactions`, `transaction_details` (`databasewebayam.sql:3,12,25,36`)',
  'Online orders: `config/database.js:27-51` (`online_orders`, `online_order_items`)',
  'Reservasi: dibuat di runtime `controllers/AdminReservationController.js` & `CustomerController.js`',
  'Relasi: `transactions` ↔ `transaction_details`, orders ↔ items, users sebagai FK',
]);

slide('UI & Layout', [
  'Layout pelanggan: `views/layouts/customer-start.ejs:37-62` (navbar, badge keranjang)',
  'Halaman menu: `views/customer/order.ejs` dengan grid Bootstrap dan filter',
  'Perubahan terbaru: menu full-width, keranjang di bawah, hapus floating cart',
  'Format harga & badge status menggunakan EJS dan kelas Bootstrap',
]);

slide('Keamanan & Validasi', [
  'Auth middleware: `middleware/auth.js` (role-based akses admin/lecturer/customer)',
  'Validator: `express-validator` untuk input menu dan form',
  'Session cookie httpOnly & maxAge, store di MySQL',
  'Password hashing: `bcryptjs` saat bootstrap pengguna',
]);

slide('Konfigurasi & Menjalankan', [
  'Env: `env.example` → `PORT`, `DB_*`, `SESSION_SECRET`, `UPLOAD_MAX_SIZE`',
  'Instal: `npm install` (lihat `package.json` dependencies)',
  'Jalankan dev: `npm run dev` atau production: `npm start`',
  'Import `databasewebayam.sql` untuk tabel inti dan data dummy',
]);

slide('Demo Endpoint & Navigasi', [
  '`/` → Home',
  '`/customer/order` → Pemesanan online',
  '`/customer/cart` → Keranjang, `/transactions` → transaksi kasir',
  '`/admin` → Dashboard admin, `/admin/online-orders`, `/admin/reservations`',
]);

slide('Perubahan Terakhir & Alasan', [
  'Hapus floating cart untuk menghindari konflik UI dan redundansi',
  'Pulihkan `cartTotal` di render context agar tampil di sidebar keranjang',
  'Ubah grid menjadi full-width untuk menghilangkan ruang kosong',
  'Optimasi UX: badge jumlah keranjang, tombol reservasi, loading state',
]);

slide('Rencana Pengembangan', [
  'Notifikasi WhatsApp otomatis untuk status reservasi & order',
  'Penyempurnaan laporan: ekspor CSV/PDF dan filter lanjutan',
  'Peningkatan keamanan: CSRF protection dan rate limiting',
  'Pengujian end-to-end dan performa pada halaman menu',
]);

pptx.writeFile('High-Tech Kuliner - Presentasi.pptx');

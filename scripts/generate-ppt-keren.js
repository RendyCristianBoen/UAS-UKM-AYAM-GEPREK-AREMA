const PptxGenJS = require('pptxgenjs');
const fs = require('fs');
const path = require('path');

const pptx = new PptxGenJS();

const logoPath = path.join(__dirname, '..', 'public', 'images', 'logo.svg');
const hasLogo = fs.existsSync(logoPath);

pptx.defineSlideMaster({
  title: 'MASTER_SLIDE',
  background: { color: 'FFFFFF' },
  objects: [
    { rect: { x: 0, y: 0, w: '100%', h: 0.6, fill: { color: 'D84315' } } },
    ...(hasLogo ? [{ image: { x: 0.2, y: 0.05, w: 0.5, h: 0.5, path: logoPath } }] : []),
    { text: { text: 'High-Tech Kuliner – Ayam Geprek Arema', options: { x: hasLogo ? 0.8 : 0.2, y: 0.1, w: 9, fontSize: 16, bold: true, color: 'FFFFFF' } } }
  ],
  margin: [0.5, 0.5, 0.5, 0.5]
});

pptx.defineSlideMaster({
  title: 'SECTION_SLIDE',
  background: { color: 'FFF3E0' },
  objects: [
    { rect: { x: 0, y: 0, w: '100%', h: 1.2, fill: { color: 'BF360C' } } },
    ...(hasLogo ? [{ image: { x: 0.2, y: 0.2, w: 0.8, h: 0.8, path: logoPath } }] : [])
  ],
  margin: [0.5, 0.5, 0.5, 0.5]
});

function coverSlide() {
  const slide = pptx.addSlide({ masterName: 'SECTION_SLIDE' });
  slide.addText('High-Tech Kuliner', { x: 0.5, y: 1.8, w: 9, fontSize: 48, bold: true, color: 'BF360C', align: 'center' });
  slide.addText('Sistem Manajemen Ayam Geprek Arema', { x: 0.5, y: 2.8, w: 9, fontSize: 28, color: '424242', align: 'center' });
  slide.addText('Presentasi Proyek UAS IF451', { x: 0.5, y: 3.8, w: 9, fontSize: 20, color: '757575', align: 'center' });
  slide.addText('Node.js • Express • EJS • MySQL • Bootstrap', { x: 0.5, y: 5.2, w: 9, fontSize: 18, color: 'D84315', align: 'center', italic: true });
  slide.addText(new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }), { x: 0.5, y: 6.2, w: 9, fontSize: 14, color: '9E9E9E', align: 'center' });
}

function sectionSlide(title, subtitle) {
  const slide = pptx.addSlide({ masterName: 'SECTION_SLIDE' });
  slide.addText(title, { x: 0.5, y: 1.8, w: 9, fontSize: 40, bold: true, color: 'BF360C', align: 'center' });
  if (subtitle) slide.addText(subtitle, { x: 0.5, y: 2.8, w: 9, fontSize: 24, color: '424242', align: 'center' });
}

function contentSlide(title, points, icon = null) {
  const slide = pptx.addSlide({ masterName: 'MASTER_SLIDE' });
  slide.addText(title, { x: 0.5, y: 0.8, w: 9, fontSize: 28, bold: true, color: 'D84315' });
  if (icon) slide.addText(icon, { x: 0.5, y: 1.4, w: 9, fontSize: 48, color: 'FF8A65', align: 'center' });
  const items = points.map((t) => ({ text: t, options: { fontSize: 18, color: '424242', lineSpacing: 28 } }));
  slide.addText(items, { x: 0.7, y: icon ? 2.2 : 1.4, w: 8.6, h: 5, bullet: { code: '25AA' }, lineSpacing: 28 });
}

function imageSlide(title, points, imagePath, caption) {
  const slide = pptx.addSlide({ masterName: 'MASTER_SLIDE' });
  slide.addText(title, { x: 0.5, y: 0.8, w: 9, fontSize: 28, bold: true, color: 'D84315' });
  const items = points.map((t) => ({ text: t, options: { fontSize: 16, color: '424242' } }));
  slide.addText(items, { x: 0.7, y: 1.4, w: 4.5, h: 4, bullet: true, lineSpacing: 24 });
  if (fs.existsSync(imagePath)) {
    slide.addImage({ path: imagePath, x: 5.5, y: 1.4, w: 3.5, h: 3.5 });
    slide.addText(caption, { x: 5.5, y: 5.1, w: 3.5, fontSize: 12, color: '757575', align: 'center' });
  }
}

coverSlide();

sectionSlide('Arsitektur & Struktur Proyek', 'Organisasi kode yang terstruktur');

contentSlide('Stack Teknologi', [
  'Backend: Node.js dengan framework Express',
  'Frontend: EJS templating + Bootstrap 5',
  'Database: MySQL dengan connection pooling',
  'Session: express-session + MySQL store',
  'Authentication: bcryptjs untuk password hashing'
], '💻');

contentSlide('Struktur Folder', [
  '`server.js` – Entry point & middleware setup',
  '`config/database.js` – MySQL pool & auto-init tabel',
  '`routes/*.js` – Pemetaan URL ke controller',
  '`controllers/*.js` – Logika bisnis & render view',
  '`views/**/*.ejs` – Template antarmuka pelanggan & admin',
  '`middleware/*.js` – Auth, upload, dan validasi input'
], '📁');

sectionSlide('Fitur Utama', 'Pemesanan Online & Reservasi');

contentSlide('Pemesanan Online', [
  'Menu kategori: ayam, nasi, minuman, side dish, paket',
  'Keranjang belanja dengan hitung otomatis',
  'Checkout transaksi & invoice otomatis',
  'Status real-time: pending → approved → in kitchen → ready → delivered',
  'Riwayat pesanan dengan timeline status'
], '🛒');

contentSlide('Reservasi Meja', [
  'Form reservasi: nama, telepon, tanggal, waktu, jumlah orang',
  'Status persetujuan admin: pending / approved / rejected',
  'Notifikasi real-time via Server-Sent Events (SSE)',
  'Riwayat reservasi lengkap dengan alasan penolakan',
  'Kebijakan: konfirmasi WhatsApp, toleransi 15 menit'
], '🪑');

sectionSlide('Panel Admin', 'Dashboard & Manajemen');

contentSlide('Dashboard Admin', [
  'Statistik penjualan harian & bulanan',
  'Grafik pendapatan 7 hari terakhir',
  'Menu populer berdasarkan kuantitas terjual',
  'Jumlah pesanan online & reservasi pending',
  'Transaksi kasir terbaru dengan detail item'
], '📊');

contentSlide('Manajemen Menu', [
  'CRUD menu dengan upload gambar',
  'Kategori & tingkat kepedasan (0-3)',
  'Status ketersediaan (available/unavailable)',
  'Validasi input dengan express-validator',
  'Penyimpanan file di `public/uploads/`'
], '🍗');

sectionSlide('Teknis Implementasi', 'Kode & Database');

imageSlide('Skema Database', [
  '`users` – Autentikasi multi-role (admin/lecturer/student)',
  '`menus` – Data menu dengan gambar & kategori',
  '`transactions` & `transaction_details` – Transaksi kasir',
  '`online_orders` & `online_order_items` – Pemesanan online',
  '`reservations` – Reservasi meja (dibuat otomatis)'
], path.join(__dirname, '..', 'databasewebayam.sql'), 'File: databasewebayam.sql');

contentSlide('Session & Cart', [
  'Session store di MySQL untuk persistensi',
  'Cart disimpan di `req.session.cart` (array of items)',
  'Perhitungan otomatis: total = Σ(price × quantity)',
  'Badge jumlah item di navbar (real-time)',
  'Checkout snapshot disimpan untuk konfirmasi'
], '🛍️');

sectionSlide('Perubahan Terakhir', 'Optimasi UI/UX');

contentSlide('Penyesuaian Layout', [
  'Hapus floating cart widget (redundansi)',
  'Pulihkan `cartTotal` di render context',
  'Ubah layout menjadi full-width (col-12)',
  'Tombol reservasi di halaman menu',
  'Loading state & empty state untuk kesan profesional'
], '🎨');

contentSlide('Peningkatan UX', [
  'Badge notifikasi jumlah item di keranjang',
  'Filter & pencarian menu berbasis kategori',
  'Timeline status pesanan & reservasi',
  'Konfirmasi hapus item dari keranjang',
  'Responsive design untuk mobile & tablet'
], '📱');

sectionSlide('Demo & Cara Pakai', 'Endpoint & Navigasi');

contentSlide('Endpoint Utama', [
  '`/` – Halaman home & branding',
  '`/customer/order` – Pemesanan online (full-width)',
  '`/customer/cart` – Keranjang belanja',
  '`/customer/orders` – Riwayat pesanan saya',
  '`/admin` – Dashboard admin dengan statistik'
], '🧭');

contentSlide('Cara Menjalankan', [
  '1. Install: `npm install` (termasuk pptxgenjs untuk PPT ini)',
  '2. Import DB: `mysql -u root kuliner_db < databasewebayam.sql`',
  '3. Copy `.env.example` ke `.env` dan sesuaikan kredensial',
  '4. Jalankan: `npm run dev` (nodemon) atau `npm start` (production)',
  '5. Login default: admin / 123456'
], '🚀');

sectionSlide('Rencana Pengembangan', 'Next Steps');

contentSlide('Fitur Mendatang', [
  'Notifikasi WhatsApp otomatis untuk status pesanan',
  'Ekspor laporan ke CSV & PDF',
  'Rating & ulasan untuk setiap pesanan',
  'Voucher diskon & loyalty points',
  'Multi-language support (ID/EN)'
], '🔮');

contentSlide('Optimasi Teknis', [
  'Caching query dengan Redis untuk performa',
  'Rate limiting & CSRF protection',
  'Unit testing dengan Jest & Supertest',
  'Docker containerization untuk deployment',
  'CI/CD pipeline dengan GitHub Actions'
], '⚙️');

const endSlide = pptx.addSlide({ masterName: 'SECTION_SLIDE' });
endSlide.addText('Terima Kasih', { x: 0.5, y: 1.8, w: 9, fontSize: 48, bold: true, color: 'BF360C', align: 'center' });
endSlide.addText('Pertanyaan & Diskusi', { x: 0.5, y: 2.8, w: 9, fontSize: 28, color: '424242', align: 'center' });
endSlide.addText('High-Tech Kuliner – Sistem Manajemen Ayam Geprek Arema', { x: 0.5, y: 5.2, w: 9, fontSize: 18, color: 'D84315', align: 'center' });
endSlide.addText('Node.js • Express • EJS • MySQL • Bootstrap', { x: 0.5, y: 6.2, w: 9, fontSize: 14, color: '9E9E9E', align: 'center' });

pptx.writeFile({ fileName: 'High-Tech Kuliner - Presentasi Keren.pptx' });
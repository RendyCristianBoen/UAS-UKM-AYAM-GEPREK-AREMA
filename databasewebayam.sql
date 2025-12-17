-- Database: kuliner_db

CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(100),
  role ENUM('admin','lecturer','student') DEFAULT 'student',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE menus (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  category ENUM('ayam','nasi','minuman','side_dish','paket') NOT NULL,
  price INT NOT NULL,
  description TEXT,
  spicy_level INT DEFAULT 0 CHECK (spicy_level BETWEEN 0 AND 3),
  variant VARCHAR(50),
  image VARCHAR(255) DEFAULT 'default.jpg',
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE transactions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  invoice VARCHAR(20) UNIQUE NOT NULL,
  user_id INT NOT NULL,
  customer_name VARCHAR(100),
  total INT NOT NULL,
  payment_method ENUM('cash','qris','debit') DEFAULT 'cash',
  transaction_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE transaction_details (
  id INT PRIMARY KEY AUTO_INCREMENT,
  transaction_id INT NOT NULL,
  menu_id INT NOT NULL,
  quantity INT NOT NULL,
  price INT NOT NULL,
  subtotal INT GENERATED ALWAYS AS (quantity * price) STORED,
  FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_id) REFERENCES menus(id)
);

-- ========== DATA DUMMY ==========
-- Password: 123456 (bcrypt hash)
INSERT INTO users (username, password, full_name, role) VALUES
('admin', '$2a$10$N9qo8uLOickgx2ZMRZoMye3H3WJ5pXU1c8Z9QpJq.5vF5Jz6vT5W.', 'Admin Utama', 'admin'),
('lecturer1', '$2a$10$N9qo8uLOickgx2ZMRZoMye3H3WJ5pXU1c8Z9QpJq.5vF5Jz6vT5W.', 'Dosen Penguji', 'lecturer'),
('student1', '$2a$10$N9qo8uLOickgx2ZMRZoMye3H3WJ5pXU1c8Z9QpJq.5vF5Jz6vT5W.', 'Mahasiswa A', 'student');

INSERT INTO menus (name, category, price, description, spicy_level, variant) VALUES
('Ayam Geprek Original', 'ayam', 15000, 'Ayam crispy digeprek dengan sambal bawang', 2, 'Tulang'),
('Ayam Geprek Mozarella', 'ayam', 22000, 'Ayam geprek dengan keju mozarella leleh', 1, 'Fillet'),
('Nasi Sambal Matah', 'nasi', 12000, 'Nasi putih dengan sambal matah khas Bali', 3, 'Level 3'),
('Es Teh Manis', 'minuman', 5000, 'Es teh dengan gula pasir', 0, 'Regular'),
('Kentang Goreng', 'side_dish', 10000, 'Kentang goreng renyah', 0, 'Medium'),
('Paket Ayam Geprek + Nasi + Es Teh', 'paket', 30000, 'Paket lengkap ayam geprek, nasi, dan es teh', 2, 'Paket Hemat'),
('Dalgona Coffee', 'minuman', 18000, 'Kopi dalgona kekinian', 0, 'Cold'),
('Dimsum Ayam', 'side_dish', 12000, 'Dimsum ayam dengan saus khusus', 0, '6 pcs');

INSERT INTO transactions (invoice, user_id, customer_name, total, payment_method) VALUES
('INV-2025-001', 1, 'Budi Santoso', 45000, 'cash'),
('INV-2025-002', 3, 'Sari Dewi', 52000, 'qris');

INSERT INTO transaction_details (transaction_id, menu_id, quantity, price) VALUES
(1, 1, 2, 15000),
(1, 4, 2, 5000),
(2, 2, 1, 22000),
(2, 3, 1, 12000),
(2, 5, 2, 10000);
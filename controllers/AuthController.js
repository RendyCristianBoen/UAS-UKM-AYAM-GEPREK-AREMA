const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const db = require('../config/database');

const pool = db.promise();

const renderLogin = (req, res) => {
  if (req.session.user) {
    if (req.session.user.role === 'admin' || req.session.user.role === 'lecturer') {
      return res.redirect('/admin');
    }
    return res.redirect('/customer/order');
  }
  res.render('auth/login', { title: 'Login', page: 'login' });
};

const renderSignup = (req, res) => {
  res.render('auth/signup', { title: 'Signup', page: 'signup' });
};

const login = async (req, res) => {
  console.log('Login controller reached - body:', req.body);
  
  const errors = validationResult(req);
  console.log('Validation errors:', errors.array());
  
  if (!errors.isEmpty()) {
    req.flash('error_msg', errors.array()[0].msg);
    return res.redirect('/login');
  }

  const { username, password } = req.body;

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS login_attempts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) NOT NULL,
        ip VARCHAR(100) NOT NULL,
        attempts INT NOT NULL DEFAULT 0,
        locked_until DATETIME NULL,
        last_attempt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX(username), INDEX(ip)
      ) ENGINE=InnoDB;
    `);

    const ip = (req.headers['x-forwarded-for'] || req.ip || '').toString().split(',')[0].trim();
    const [[attempt]] = await pool.query(
      'SELECT * FROM login_attempts WHERE username = ? AND ip = ? ORDER BY id DESC LIMIT 1',
      [username, ip]
    );
    if (attempt && attempt.locked_until && new Date(attempt.locked_until) > new Date()) {
      req.flash('error_msg', 'Akun sementara dikunci karena percobaan login berulang. Coba lagi beberapa menit lagi');
      return res.redirect('/login');
    }
    if (req.session.user && req.session.user.username && req.session.user.username !== username) {
      req.flash('error_msg', `Anda sudah login sebagai ${req.session.user.full_name}. Logout terlebih dahulu untuk mengganti akun`);
      if (req.session.user.role === 'admin' || req.session.user.role === 'lecturer') {
        return res.redirect('/admin');
      }
      return res.redirect('/customer/order');
    }

    const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);

    if (!rows.length) {
      const nowLock = attempt && attempt.attempts + 1 >= 5;
      await pool.query(
        nowLock
          ? 'UPDATE login_attempts SET attempts = attempts + 1, last_attempt = NOW(), locked_until = DATE_ADD(NOW(), INTERVAL 15 MINUTE) WHERE id = ?'
          : (attempt ? 'UPDATE login_attempts SET attempts = attempts + 1, last_attempt = NOW() WHERE id = ?' : 'INSERT INTO login_attempts (username, ip, attempts) VALUES (?, ?, 1)'),
        attempt ? [attempt.id] : [username, ip]
      );
      req.flash('error_msg', 'Username tidak ditemukan');
      return res.redirect('/login');
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      const nowLock = attempt && attempt.attempts + 1 >= 5;
      await pool.query(
        nowLock
          ? 'UPDATE login_attempts SET attempts = attempts + 1, last_attempt = NOW(), locked_until = DATE_ADD(NOW(), INTERVAL 15 MINUTE) WHERE id = ?'
          : (attempt ? 'UPDATE login_attempts SET attempts = attempts + 1, last_attempt = NOW() WHERE id = ?' : 'INSERT INTO login_attempts (username, ip, attempts) VALUES (?, ?, 1)'),
        attempt ? [attempt.id] : [username, ip]
      );
      req.flash('error_msg', 'Password salah');
      return res.redirect('/login');
    }

    req.session.regenerate((regenErr) => {
      if (regenErr) {
        console.error('Session regenerate error:', regenErr);
        req.flash('error_msg', 'Terjadi kesalahan sistem');
        return res.redirect('/login');
      }
      req.session.user = {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        role: user.role,
      };
      if (!req.session.cart) {
        req.session.cart = [];
      }
      req.flash('success_msg', `Selamat datang, ${user.full_name}`);
      req.session.save((err) => {
        if (err) {
          console.error('Session save error:', err);
          req.flash('error_msg', 'Terjadi kesalahan sistem');
          return res.redirect('/login');
        }
        // Reset login attempts on successful login
        pool.query('DELETE FROM login_attempts WHERE username = ? AND ip = ?', [username, ip]).catch(() => {});
        if (user.role === 'admin' || user.role === 'lecturer') {
          return res.redirect('/admin');
        }
        return res.redirect('/customer/order');
      });
    });
  } catch (error) {
    console.error('Login error:', error);
    console.error('Error stack:', error.stack);
    req.flash('error_msg', 'Terjadi kesalahan saat login');
    res.redirect('/login');
  }
};

const signup = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    req.flash('error_msg', errors.array()[0].msg);
    return res.redirect('/signup');
  }

  const { username, password, full_name } = req.body;

  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE username = ?', [username]);
    if (existing.length) {
      req.flash('error_msg', 'Username sudah digunakan');
      return res.redirect('/signup');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)',
      [username, hashedPassword, full_name, 'customer']
    );

    req.session.regenerate((regenErr) => {
      if (regenErr) {
        console.error('Session regenerate error:', regenErr);
        req.flash('error_msg', 'Terjadi kesalahan saat registrasi');
        return res.redirect('/signup');
      }
      req.session.user = {
        id: result.insertId,
        username: username,
        full_name: full_name,
        role: 'customer',
      };
      if (!req.session.cart) {
        req.session.cart = [];
      }
      req.flash('success_msg', `Registrasi berhasil! Selamat datang, ${full_name}`);
      req.session.save((err) => {
        if (err) {
          console.error('Session save error:', err);
          req.flash('error_msg', 'Terjadi kesalahan sistem');
          return res.redirect('/login');
        }
        res.redirect('/customer/order');
      });
    });
  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Terjadi kesalahan saat registrasi');
    res.redirect('/signup');
  }
};

const logout = (req, res) => {
  const sid = req.sessionID;
  req.session.destroy(() => {
    res.clearCookie('kuliner.sid');
    res.clearCookie('kuliner_admin.sid');
    res.redirect('/');
  });
};

module.exports = {
  renderLogin,
  renderSignup,
  login,
  signup,
  logout,
};


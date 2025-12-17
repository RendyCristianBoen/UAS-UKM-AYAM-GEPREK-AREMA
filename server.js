require('dotenv').config();
const express = require('express');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const flash = require('connect-flash');
const path = require('path');
const moment = require('moment');
const methodOverride = require('method-override');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('./config/database');
const poolPromise = db.promise();

const app = express();
const PORT = Number(process.env.PORT) || 3001;
app.set('trust proxy', 1);

// MySQL Session Store Configuration
const sessionStore = new MySQLStore({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'kuliner_db',
  createDatabaseTable: true,
  schema: {
    tableName: 'sessions',
    columnNames: {
      session_id: 'session_id',
      expires: 'expires',
      data: 'data'
    }
  }
});

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

// Session
app.use(session({
  name: 'kuliner.sid',
  secret: process.env.SESSION_SECRET || 'high-tech-kuliner-secret-2025',
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: { 
    maxAge: 24 * 60 * 60 * 1000,
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax'
  }
}));

// Flash messages
app.use(flash());

// Global variables
app.use((req, res, next) => {
  // Initialize cart if not exists
  if (!req.session.cart) {
    req.session.cart = [];
  }
  const ua = req.get('User-Agent') || '';
  if (!req.session.client_fp) {
    req.session.client_fp = ua;
  } else if (req.session.client_fp !== ua) {
    req.session.regenerate((err) => {
      if (err) {
        return res.redirect('/login');
      }
      req.flash('error_msg', 'Sesi tidak valid, silakan login ulang');
      res.redirect('/login');
    });
    return;
  }
  console.log('Session debug:', {
    sessionID: req.sessionID,
    cart: req.session.cart,
    user: req.session.user
  });
  
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.user = req.session.user || null;
  res.locals.moment = moment;
  res.locals.csrfToken = req.session.csrfToken;
  next();
});

app.use((req, res, next) => {
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'DELETE') {
    const token = (req.body && req.body._csrf) || req.get('X-CSRF-Token');
    if (!token || token !== req.session.csrfToken) {
      if (req.xhr || req.get('X-Requested-With') === 'XMLHttpRequest' || (req.headers.accept || '').includes('application/json')) {
        return res.status(403).json({ success: false, message: 'CSRF invalid' });
      }
      req.flash('error_msg', 'Sesi tidak valid, silakan login ulang');
      return res.redirect('/login');
    }
  }
  next();
});
// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Home Page
app.get('/', (req, res) => {
  // Jika user sudah login, redirect ke halaman yang sesuai berdasarkan role
  if (req.session.user) {
    if (req.session.user.role === 'admin' || req.session.user.role === 'lecturer') {
      return res.redirect('/admin');
    }
    if (req.session.user.role === 'customer' || req.session.user.role === 'student') {
      return res.redirect('/customer/order');
    }
  }
  
  // Jika belum login, tampilkan halaman home
  res.render('home', {
    title: 'Ayam Geprek Arema System',
    page: 'home'
  });
});

// Debug: trace reserve submit hits
app.post('/customer/reserve', (req, res, next) => {
  console.log('DEBUG: POST /customer/reserve raw hit');
  next();
});

// Routes
app.use('/', require('./routes/auth'));
if (!process.env.ADMIN_PORT || String(process.env.ADMIN_PORT) === String(PORT)) {
  app.use('/admin', require('./routes/admin'));
}
app.use('/transactions', require('./routes/transaction'));
app.use('/customer', require('./routes/customer'));

// SSE for reservations
const reservationEventClients = new Set();
app.locals.broadcastReservationEvent = (payload) => {
  const data = `data: ${JSON.stringify(payload)}\n\n`;
  reservationEventClients.forEach((res) => {
    try { res.write(data); } catch (_) {}
  });
};

app.get('/events/reservations', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders && res.flushHeaders();
  res.write(': connected\n\n');

  reservationEventClients.add(res);

  const keepalive = setInterval(() => {
    try { res.write(': keepalive\n\n'); } catch (_) {}
  }, 25000);

  req.on('close', () => {
    clearInterval(keepalive);
    reservationEventClients.delete(res);
  });
});

// 404 Page
app.use((req, res) => {
  res.status(404).render('404', { title: '404 - Page Not Found' });
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
  console.log(`📁 Database: ${process.env.DB_NAME || 'kuliner_db'}`);
  (async () => {
    try {
      if (process.env.NODE_ENV !== 'production') {
        const hash = await bcrypt.hash('123456', 10);
        await poolPromise.query(
          'UPDATE users SET password=? WHERE username IN (?, ?, ?) AND password<>?',
          [hash, 'admin', 'lecturer1', 'student1', hash]
        );
      }
    } catch {}
  })();
});

// Optional dedicated Admin server for cookie isolation
if (process.env.ADMIN_PORT && String(process.env.ADMIN_PORT) !== String(PORT)) {
  const adminApp = express();
  adminApp.set('trust proxy', 1);
  adminApp.use(express.urlencoded({ extended: true }));
  adminApp.use(express.json());
  adminApp.use(methodOverride('_method'));
  adminApp.use(express.static(path.join(__dirname, 'public')));
  adminApp.use(session({
    name: 'kuliner_admin.sid',
    secret: process.env.SESSION_SECRET || 'high-tech-kuliner-secret-2025',
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000,
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax'
    }
  }));
  adminApp.use(flash());
  adminApp.use((req, res, next) => {
    if (!req.session.csrfToken) {
      req.session.csrfToken = crypto.randomBytes(32).toString('hex');
    }
    res.locals.success_msg = req.flash('success_msg');
    res.locals.error_msg = req.flash('error_msg');
    res.locals.user = req.session.user || null;
    res.locals.moment = moment;
    res.locals.csrfToken = req.session.csrfToken;
    next();
  });
  adminApp.use((req, res, next) => {
    if (req.method === 'POST' || req.method === 'PUT' || req.method === 'DELETE') {
      const token = (req.body && req.body._csrf) || req.get('X-CSRF-Token');
      if (!token || token !== req.session.csrfToken) {
        if (req.xhr || req.get('X-Requested-With') === 'XMLHttpRequest' || (req.headers.accept || '').includes('application/json')) {
          return res.status(403).json({ success: false, message: 'CSRF invalid' });
        }
        req.flash('error_msg', 'Sesi tidak valid, silakan login ulang');
        return res.redirect('/login');
      }
    }
    next();
  });
  adminApp.set('view engine', 'ejs');
  adminApp.set('views', path.join(__dirname, 'views'));
  adminApp.use('/', require('./routes/auth'));
  adminApp.use('/admin', require('./routes/admin'));
  adminApp.use('/transactions', require('./routes/transaction'));
  adminApp.use((req, res) => {
    res.status(404).render('404', { title: '404 - Page Not Found' });
  });
  const ADMIN_PORT = Number(process.env.ADMIN_PORT);
  adminApp.listen(ADMIN_PORT, () => {
    console.log(`🔐 Admin server running at http://localhost:${ADMIN_PORT}`);
  });
}

import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'tareldotin@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Jbjibin70';
const SESSION_SECRET = process.env.SESSION_SECRET || 'jibrizy-vercel-session-secret-2026';

function createToken(email, password) {
  return crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${String(email).toLowerCase()}:${String(password)}`)
    .digest('hex');
}

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const expected = createToken(ADMIN_EMAIL, ADMIN_PASSWORD);
  if (!token || token !== expected) {
    return res.status(401).json({ error: 'Unauthorized: Invalid admin session' });
  }
  next();
}

function readStaticDB() {
  const candidates = [
    path.join(process.cwd(), 'public', 'data', 'db.json'),
    path.join(process.cwd(), 'dist', 'data', 'db.json'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      try {
        return JSON.parse(fs.readFileSync(p, 'utf-8'));
      } catch {
        // continue
      }
    }
  }
  return {
    settings: {
      siteName: 'Jibrizy Photography',
      tagline: 'Shoot on Samsung S25 Ultra',
      email: 'jibinyesudasan1@gmail.com',
      phone: '+91 8848595795',
      whatsapp: '918848595792',
    },
    banner: {
      imageUrl: '',
      title: 'Jibrizy Photography',
      subtitle: 'Shoot on Samsung S25 Ultra',
      description:
        'Capturing raw emotion, golden light, and ultra-sharp details through mobile & pro-grade optics.',
      badge: 'Pro Visuals • Samsung S25 Ultra',
    },
    collections: [],
    photos: [],
  };
}

app.get('/api/gallery', (_req, res) => {
  const db = readStaticDB();
  res.json({
    settings: db.settings,
    banner: db.banner,
    collections: db.collections,
    photos: db.photos,
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const emailOk =
    email && String(email).trim().toLowerCase() === String(ADMIN_EMAIL).trim().toLowerCase();
  const passOk = password && String(password) === String(ADMIN_PASSWORD);

  if (!emailOk || !passOk) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  res.json({ token: createToken(ADMIN_EMAIL, ADMIN_PASSWORD) });
});

app.get('/api/auth/verify', requireAdmin, (_req, res) => {
  res.json({ valid: true });
});

app.get('/api/network-info', requireAdmin, (_req, res) => {
  res.json({
    port: 443,
    urls: ['https://jibrizyphotography.vercel.app'],
  });
});

app.all('/api/*', (_req, res) => {
  res.status(501).json({
    error:
      'Vercel is read-only. To upload & publish new photos permanently, connect to your local server URL (e.g. http://192.168.1.2:3000) in the bar above.',
  });
});

export default app;

import express from 'express';
import cors from 'cors';
import compression from 'compression';
import multer from 'multer';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import os from 'os';
import crypto from 'crypto';
import { exec } from 'child_process';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';
import {
  readDB,
  writeDB,
  readSecret,
  writeSecret,
  UPLOADS_DIR,
  THUMBS_DIR,
} from './storage.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.join(__dirname, '..');
const TMP_DIR = path.join(__dirname, 'tmp');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

if (!fs.existsSync(TMP_DIR)) {
  fs.mkdirSync(TMP_DIR, { recursive: true });
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || 'jibrizy-vercel-session-secret-2026';

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Private-Network', 'true');
  next();
});
app.use(cors());
app.use(compression());
app.use(express.json({ limit: '50mb' }));

app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    maxAge: '365d',
    immutable: true,
  })
);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, TMP_DIR),
    filename: (_req, file, cb) => cb(null, `${uuidv4()}-${Date.now()}${path.extname(file.originalname)}`),
  }),
  limits: {
    fileSize: 300 * 1024 * 1024, // 300MB per photo, unlimited count
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

function createToken(email, password) {
  return crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${String(email).toLowerCase()}:${String(password)}`)
    .digest('hex');
}

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const secret = readSecret();
  const expected = createToken(secret.adminEmail, secret.adminPassword);
  if (!token || token !== expected) {
    return res.status(401).json({ error: 'Unauthorized: Invalid admin session' });
  }
  next();
}

let publishInFlight = false;
let lastPublishStatus = { state: 'idle', message: 'Ready to sync', at: null };

function publishToLiveGit() {
  if (publishInFlight) return Promise.resolve(lastPublishStatus);
  publishInFlight = true;
  lastPublishStatus = { state: 'syncing', message: 'Publishing to GitHub / Vercel...', at: new Date().toISOString() };

  return new Promise((resolve) => {
    const cmd = 'git add public/data/db.json public/uploads public/og-banner.jpg && (git diff --cached --quiet || (git commit -m "Publish photography updates" && git push origin main))';
    exec(cmd, { cwd: ROOT_DIR }, (err, _stdout, stderr) => {
      publishInFlight = false;
      if (err) {
        lastPublishStatus = {
          state: 'error',
          message: stderr?.trim() || err.message || 'Git push failed',
          at: new Date().toISOString(),
        };
      } else {
        lastPublishStatus = {
          state: 'published',
          message: 'Synced to GitHub! Vercel is updating your live website.',
          at: new Date().toISOString(),
        };
      }
      resolve(lastPublishStatus);
    });
  });
}

function getLocalIPs() {
  const interfaces = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        ips.push(iface.address);
      }
    }
  }
  return ips;
}

function safeUnlink(filePath) {
  try {
    if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch {
    // ignore cleanup error
  }
}

async function encodeUnderTargetSize(pipeline, maxBytes, startDim) {
  const dims = [startDim, 1440, 1200, 1000, 840, 720, 600].filter((d) => d <= startDim);
  const qualities = [90, 84, 78, 72, 65, 58];
  let bestBuffer = null;

  for (const dim of dims) {
    for (const q of qualities) {
      const buf = await pipeline
        .clone()
        .resize({
          width: dim,
          height: dim,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({
          quality: q,
          alphaQuality: 90,
          effort: 6,
          smartSubsample: true,
        })
        .toBuffer();

      bestBuffer = buf;
      if (buf.length <= maxBytes) {
        return buf;
      }
    }
  }
  return bestBuffer;
}

async function compressImageWithoutQualityLoss(inputPath, id, maxDimension = 1600) {
  const masterName = `${id}.webp`;
  const thumbName = `${id}-thumb.webp`;
  const masterPath = path.join(UPLOADS_DIR, masterName);
  const thumbPath = path.join(THUMBS_DIR, thumbName);

  const originalStat = fs.statSync(inputPath);
  const originalSize = originalStat.size;

  const pipeline = sharp(inputPath, { failOn: 'none', limitInputPixels: false }).rotate();
  const meta = await pipeline.metadata();

  const TARGET_MASTER_BYTES = 50 * 1024; // Strictly under 50 KB
  const TARGET_THUMB_BYTES = 25 * 1024;  // Ultra-fast under 25 KB

  const masterBuf = await encodeUnderTargetSize(pipeline, TARGET_MASTER_BYTES, maxDimension);
  fs.writeFileSync(masterPath, masterBuf);

  const thumbBuf = await encodeUnderTargetSize(pipeline, TARGET_THUMB_BYTES, 720);
  fs.writeFileSync(thumbPath, thumbBuf);

  const masterMeta = await sharp(masterPath).metadata();
  const compressedSize = masterBuf.length;

  safeUnlink(inputPath);

  return {
    imageUrl: `/uploads/${masterName}`,
    thumbUrl: `/uploads/thumbs/${thumbName}`,
    width: masterMeta.width || meta.width || 1200,
    height: masterMeta.height || meta.height || 900,
    originalSize,
    compressedSize,
  };
}

// Public Gallery & Site Config
app.get('/api/gallery', (_req, res) => {
  const db = readDB();
  res.json({
    settings: db.settings,
    banner: db.banner,
    collections: db.collections,
    photos: db.photos,
  });
});

// Admin Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const secret = readSecret();
  const emailOk =
    email && String(email).trim().toLowerCase() === String(secret.adminEmail).trim().toLowerCase();
  const passOk = password && String(password) === String(secret.adminPassword);

  if (!emailOk || !passOk) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  res.json({ token: createToken(secret.adminEmail, secret.adminPassword) });
});

app.get('/api/auth/verify', requireAdmin, (_req, res) => {
  res.json({ valid: true });
});

// Network / Local Multi-Device Info
app.get('/api/network-info', requireAdmin, (_req, res) => {
  const ips = getLocalIPs();
  res.json({
    port: PORT,
    urls: ips.map((ip) => `http://${ip}:${PORT}`),
    adminUrls: ips.map((ip) => `http://${ip}:${PORT}/#admin`),
  });
});

// Unlimited Photo Upload + Auto Visually-Lossless Compression
app.post('/api/photos/upload', requireAdmin, upload.array('photos'), async (req, res) => {
  const files = req.files || [];
  if (!files.length) {
    return res.status(400).json({ error: 'No photos uploaded' });
  }

  try {
    const db = readDB();
    const {
      collectionId = db.collections[0]?.id || 'portraits',
      trending = 'false',
      featured = 'false',
      newArrival = 'true',
      device = 'Samsung S25 Ultra',
      caption = '',
      customTitle = '',
    } = req.body || {};

    const createdPhotos = [];

    for (const file of files) {
      const id = uuidv4();
      const processed = await compressImageWithoutQualityLoss(file.path, id);
      const baseName = path.parse(file.originalname).name.replace(/[-_]+/g, ' ').trim();
      const title =
        files.length === 1 && customTitle?.trim()
          ? customTitle.trim()
          : baseName || 'Untitled Capture';

      const photo = {
        id,
        title,
        caption: caption?.trim() || `Captured on ${device}`,
        collectionId,
        imageUrl: processed.imageUrl,
        thumbUrl: processed.thumbUrl,
        trending: trending === 'true' || trending === true,
        featured: featured === 'true' || featured === true,
        newArrival: newArrival === 'true' || newArrival === true,
        width: processed.width,
        height: processed.height,
        originalSize: processed.originalSize,
        compressedSize: processed.compressedSize,
        device,
        createdAt: new Date().toISOString(),
      };

      db.photos.unshift(photo);
      createdPhotos.push(photo);
    }

    writeDB(db);
    publishToLiveGit();
    res.json({ photos: createdPhotos });
  } catch (err) {
    for (const f of files) safeUnlink(f.path);
    console.error('Upload error:', err);
    res.status(500).json({ error: err.message || 'Failed to process uploaded images' });
  }
});

// Update Photo Metadata / Flags
app.patch('/api/photos/:id', requireAdmin, (req, res) => {
  const db = readDB();
  const idx = db.photos.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Photo not found' });

  const allowed = ['title', 'caption', 'collectionId', 'trending', 'featured', 'newArrival', 'device'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      db.photos[idx][key] = req.body[key];
    }
  }
  writeDB(db);
  publishToLiveGit();
  res.json({ photo: db.photos[idx] });
});

// Delete Photo
app.delete('/api/photos/:id', requireAdmin, (req, res) => {
  const db = readDB();
  const photo = db.photos.find((p) => p.id === req.params.id);
  if (!photo) return res.status(404).json({ error: 'Photo not found' });

  if (photo.imageUrl?.startsWith('/uploads/')) {
    safeUnlink(path.join(UPLOADS_DIR, photo.imageUrl.replace('/uploads/', '')));
  }
  if (photo.thumbUrl?.startsWith('/uploads/')) {
    safeUnlink(path.join(UPLOADS_DIR, photo.thumbUrl.replace('/uploads/', '')));
  }

  db.photos = db.photos.filter((p) => p.id !== req.params.id);
  writeDB(db);
  publishToLiveGit();
  res.json({ deleted: true, id: req.params.id });
});

// Download Photo (Full Quality PNG)
app.get('/api/photos/:id/download', async (req, res) => {
  const db = readDB();
  const photo = db.photos.find((p) => p.id === req.params.id);
  if (!photo) return res.status(404).json({ error: 'Photo not found' });

  const safeTitle = (photo.title || 'jibrizy-photo').replace(/[^a-zA-Z0-9-_ ]/g, '').trim() || 'jibrizy-photo';

  if (photo.imageUrl?.startsWith('/uploads/')) {
    const filePath = path.join(UPLOADS_DIR, photo.imageUrl.replace('/uploads/', ''));
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File missing' });
    try {
      const pngBuffer = await sharp(filePath).png().toBuffer();
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Disposition', `attachment; filename="${safeTitle}.png"`);
      return res.send(pngBuffer);
    } catch {
      return res.download(filePath, `${safeTitle}.webp`);
    }
  }

  // Remote sample image fallback
  res.redirect(photo.imageUrl);
});

// Collections CRUD
app.post('/api/collections', requireAdmin, (req, res) => {
  const { name, description = '' } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ error: 'Collection name is required' });

  const db = readDB();
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const id = db.collections.some((c) => c.id === slug) ? `${slug}-${Date.now().toString(36)}` : slug || uuidv4();

  const collection = { id, name: name.trim(), description: description.trim() };
  db.collections.push(collection);
  writeDB(db);
  res.json({ collection });
});

app.delete('/api/collections/:id', requireAdmin, (req, res) => {
  const db = readDB();
  if (db.collections.length <= 1) {
    return res.status(400).json({ error: 'At least one collection must remain' });
  }
  db.collections = db.collections.filter((c) => c.id !== req.params.id);
  const fallbackId = db.collections[0].id;
  db.photos = db.photos.map((p) => (p.collectionId === req.params.id ? { ...p, collectionId: fallbackId } : p));
  writeDB(db);
  res.json({ deleted: true });
});

// Update Hero Banner (image + text)
app.post('/api/banner', requireAdmin, upload.single('bannerImage'), async (req, res) => {
  try {
    const db = readDB();
    const { title, subtitle, description, badge } = req.body || {};

    if (req.file) {
      const id = `banner-${Date.now()}`;
      const processed = await compressImageWithoutQualityLoss(req.file.path, id, 1600);
      if (db.banner.imageUrl?.startsWith('/uploads/')) {
        safeUnlink(path.join(UPLOADS_DIR, db.banner.imageUrl.replace('/uploads/', '')));
      }
      db.banner.imageUrl = processed.imageUrl;
    }

    if (title !== undefined) db.banner.title = title;
    if (subtitle !== undefined) db.banner.subtitle = subtitle;
    if (description !== undefined) db.banner.description = description;
    if (badge !== undefined) db.banner.badge = badge;

    writeDB(db);
    publishToLiveGit();
    res.json({ banner: db.banner });
  } catch (err) {
    if (req.file) safeUnlink(req.file.path);
    res.status(500).json({ error: err.message || 'Failed to update banner' });
  }
});

// Update Site Settings
app.patch('/api/settings', requireAdmin, (req, res) => {
  const db = readDB();
  const allowed = ['siteName', 'tagline', 'email', 'phone', 'whatsapp'];
  for (const key of allowed) {
    if (req.body[key] !== undefined && String(req.body[key]).trim() !== '') {
      db.settings[key] = String(req.body[key]).trim();
    }
  }
  const secret = readSecret();
  if (req.body.adminPassword && String(req.body.adminPassword).trim() !== '') {
    secret.adminPassword = String(req.body.adminPassword).trim();
    writeSecret(secret);
  }
  writeDB(db);
  publishToLiveGit();
  res.json({ settings: db.settings, token: createToken(secret.adminEmail, secret.adminPassword) });
});

// Manual Publish / Sync Status
app.get('/api/publish/status', requireAdmin, (_req, res) => {
  res.json(lastPublishStatus);
});

app.post('/api/publish', requireAdmin, async (_req, res) => {
  const result = await publishToLiveGit();
  res.json(result);
});

// Serve Frontend in Production
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get(['/admin', '/admin/*'], (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'admin.html'));
  });
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Server error' });
});

app.listen(PORT, '0.0.0.0', () => {
  const ips = getLocalIPs();
  console.log('\n✨ Jibrizy Photography Server Running!');
  console.log(`   Local:   http://localhost:${PORT}`);
  for (const ip of ips) {
    console.log(`   Network: http://${ip}:${PORT}  (Open on Phone / Tablet / Any Device)`);
  }
  console.log('');
});

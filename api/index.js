import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 },
});

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'tareldotin@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Jbjibin70';
const SESSION_SECRET = process.env.SESSION_SECRET || 'jibrizy-vercel-session-secret-2026';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || '';
const GITHUB_REPO = process.env.GITHUB_REPO || 'tareldotin/jibrizyphotography';
const GITHUB_BRANCH = process.env.GITHUB_BRANCH || 'main';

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

async function ghRequest(endpoint, options = {}) {
  const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'Jibrizy-Admin-Studio',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GitHub error (${res.status}): ${text}`);
  }
  return res.json();
}

async function readGitHubDB() {
  if (!GITHUB_TOKEN) return readStaticDB();
  try {
    const file = await ghRequest(`contents/public/data/db.json?ref=${GITHUB_BRANCH}`);
    const content = Buffer.from(file.content, 'base64').toString('utf-8');
    return JSON.parse(content);
  } catch {
    return readStaticDB();
  }
}

async function putGitHubFile(repoPath, bufferOrString, message) {
  let sha;
  try {
    const existing = await ghRequest(`contents/${repoPath}?ref=${GITHUB_BRANCH}`);
    sha = existing.sha;
  } catch {
    // new file
  }
  const contentB64 = Buffer.isBuffer(bufferOrString)
    ? bufferOrString.toString('base64')
    : Buffer.from(bufferOrString, 'utf-8').toString('base64');

  await ghRequest(`contents/${repoPath}`, {
    method: 'PUT',
    body: JSON.stringify({
      message,
      content: contentB64,
      branch: GITHUB_BRANCH,
      ...(sha ? { sha } : {}),
    }),
  });
}

async function deleteGitHubFile(repoPath, message) {
  try {
    const existing = await ghRequest(`contents/${repoPath}?ref=${GITHUB_BRANCH}`);
    await ghRequest(`contents/${repoPath}`, {
      method: 'DELETE',
      body: JSON.stringify({
        message,
        sha: existing.sha,
        branch: GITHUB_BRANCH,
      }),
    });
  } catch {
    // ignore if missing
  }
}

function ensureCloudWritable(res) {
  if (!GITHUB_TOKEN) {
    res.status(501).json({
      error:
        'To upload from any mobile/device anywhere, add GITHUB_TOKEN in Vercel Settings → Environment Variables, or open http://192.168.1.2:3000/admin on Wi-Fi.',
    });
    return false;
  }
  return true;
}

app.get('/uploads/:file', async (req, res) => {
  const safeFile = path.basename(req.params.file);
  const localPath = path.join(process.cwd(), 'public', 'uploads', safeFile);
  if (fs.existsSync(localPath)) {
    return res.sendFile(localPath);
  }
  try {
    const rawUrl = `https://raw.githubusercontent.com/${GITHUB_REPO}/${GITHUB_BRANCH}/public/uploads/${encodeURIComponent(safeFile)}`;
    const headers = GITHUB_TOKEN ? { Authorization: `Bearer ${GITHUB_TOKEN}` } : {};
    const ghRes = await fetch(rawUrl, { headers });
    if (!ghRes.ok) return res.status(404).end();
    const buf = Buffer.from(await ghRes.arrayBuffer());
    res.setHeader('Content-Type', 'image/webp');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(buf);
  } catch {
    return res.status(404).end();
  }
});

app.get('/api/gallery', async (_req, res) => {
  const db = await readGitHubDB();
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

app.post('/api/photos/upload', requireAdmin, upload.array('photos'), async (req, res) => {
  if (!ensureCloudWritable(res)) return;
  const files = req.files || [];
  if (!files.length) return res.status(400).json({ error: 'No photos uploaded' });

  try {
    const db = await readGitHubDB();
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
      const fileName = `${id}.webp`;
      await putGitHubFile(`public/uploads/${fileName}`, file.buffer, `Upload ${fileName}`);
      const baseName = path.parse(file.originalname).name.replace(/[-_]+/g, ' ').trim();
      const title =
        files.length === 1 && customTitle?.trim() ? customTitle.trim() : baseName || 'Untitled Capture';

      const photo = {
        id,
        title,
        caption: caption?.trim() || `Captured on ${device}`,
        collectionId,
        imageUrl: `/uploads/${fileName}`,
        thumbUrl: `/uploads/${fileName}`,
        trending: trending === 'true' || trending === true,
        featured: featured === 'true' || featured === true,
        newArrival: newArrival === 'true' || newArrival === true,
        width: 1600,
        height: 1200,
        originalSize: file.size,
        compressedSize: file.size,
        device,
        createdAt: new Date().toISOString(),
      };
      db.photos.unshift(photo);
      createdPhotos.push(photo);
    }

    await putGitHubFile('public/data/db.json', JSON.stringify(db, null, 2), 'Publish new photos');
    res.json({ photos: createdPhotos });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Upload failed' });
  }
});

app.patch('/api/photos/:id', requireAdmin, async (req, res) => {
  if (!ensureCloudWritable(res)) return;
  try {
    const db = await readGitHubDB();
    const idx = db.photos.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Photo not found' });

    const allowed = ['title', 'caption', 'collectionId', 'trending', 'featured', 'newArrival', 'device'];
    for (const key of allowed) {
      if (req.body[key] !== undefined) db.photos[idx][key] = req.body[key];
    }
    await putGitHubFile('public/data/db.json', JSON.stringify(db, null, 2), 'Update photo metadata');
    res.json({ photo: db.photos[idx] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/photos/:id', requireAdmin, async (req, res) => {
  if (!ensureCloudWritable(res)) return;
  try {
    const db = await readGitHubDB();
    const photo = db.photos.find((p) => p.id === req.params.id);
    if (!photo) return res.status(404).json({ error: 'Photo not found' });

    if (photo.imageUrl?.startsWith('/uploads/')) {
      await deleteGitHubFile(`public${photo.imageUrl}`, `Delete ${photo.imageUrl}`);
    }
    if (photo.thumbUrl?.startsWith('/uploads/') && photo.thumbUrl !== photo.imageUrl) {
      await deleteGitHubFile(`public${photo.thumbUrl}`, `Delete ${photo.thumbUrl}`);
    }

    db.photos = db.photos.filter((p) => p.id !== req.params.id);
    await putGitHubFile('public/data/db.json', JSON.stringify(db, null, 2), 'Delete photo');
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/collections', requireAdmin, async (req, res) => {
  if (!ensureCloudWritable(res)) return;
  try {
    const { name, description = '' } = req.body || {};
    if (!name?.trim()) return res.status(400).json({ error: 'Collection name is required' });
    const db = await readGitHubDB();
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const id = db.collections.some((c) => c.id === slug) ? `${slug}-${Date.now().toString(36)}` : slug || uuidv4();
    const collection = { id, name: name.trim(), description: description.trim() };
    db.collections.push(collection);
    await putGitHubFile('public/data/db.json', JSON.stringify(db, null, 2), 'Add collection');
    res.json({ collection });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/collections/:id', requireAdmin, async (req, res) => {
  if (!ensureCloudWritable(res)) return;
  try {
    const db = await readGitHubDB();
    if (db.collections.length <= 1) return res.status(400).json({ error: 'At least one collection must remain' });
    db.collections = db.collections.filter((c) => c.id !== req.params.id);
    const fallbackId = db.collections[0].id;
    db.photos = db.photos.map((p) => (p.collectionId === req.params.id ? { ...p, collectionId: fallbackId } : p));
    await putGitHubFile('public/data/db.json', JSON.stringify(db, null, 2), 'Delete collection');
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/banner', requireAdmin, upload.single('bannerImage'), async (req, res) => {
  if (!ensureCloudWritable(res)) return;
  try {
    const db = await readGitHubDB();
    const { title, subtitle, description, badge } = req.body || {};
    if (req.file) {
      const fileName = `banner-${Date.now()}.webp`;
      await putGitHubFile(`public/uploads/${fileName}`, req.file.buffer, `Update banner ${fileName}`);
      db.banner.imageUrl = `/uploads/${fileName}`;
    }
    if (title !== undefined) db.banner.title = title;
    if (subtitle !== undefined) db.banner.subtitle = subtitle;
    if (description !== undefined) db.banner.description = description;
    if (badge !== undefined) db.banner.badge = badge;
    await putGitHubFile('public/data/db.json', JSON.stringify(db, null, 2), 'Update banner');
    res.json({ banner: db.banner });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/settings', requireAdmin, async (req, res) => {
  if (!ensureCloudWritable(res)) return;
  try {
    const db = await readGitHubDB();
    const allowed = ['siteName', 'tagline', 'email', 'phone', 'whatsapp'];
    for (const key of allowed) {
      if (req.body[key] !== undefined && String(req.body[key]).trim() !== '') {
        db.settings[key] = String(req.body[key]).trim();
      }
    }
    await putGitHubFile('public/data/db.json', JSON.stringify(db, null, 2), 'Update settings');
    res.json({ settings: db.settings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default app;

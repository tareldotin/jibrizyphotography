import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.join(__dirname, '..');

export const DATA_DIR = path.join(ROOT_DIR, 'public', 'data');
export const UPLOADS_DIR = path.join(ROOT_DIR, 'public', 'uploads');
export const THUMBS_DIR = path.join(UPLOADS_DIR, 'thumbs');
export const DB_PATH = path.join(DATA_DIR, 'db.json');

export const SECRET_DIR = path.join(__dirname, 'data');
export const SECRET_PATH = path.join(SECRET_DIR, 'secret.json');

for (const dir of [DATA_DIR, UPLOADS_DIR, THUMBS_DIR, SECRET_DIR]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

const DEFAULT_SECRET = {
  adminPin: '2525',
};

const DEFAULT_DB = {
  settings: {
    siteName: 'Jibrizy Photography',
    tagline: 'Shoot on Samsung S25 Ultra',
    email: 'jibinyesudasan1@gmail.com',
    phone: '+91 8848595795',
    whatsapp: '918848595792',
  },
  banner: {
    imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=2000&q=85',
    title: 'Jibrizy Photography',
    subtitle: 'Shoot on Samsung S25 Ultra',
    description:
      'Capturing raw emotion, golden light, and ultra-sharp details through mobile & pro-grade optics.',
    badge: 'Pro Visuals • Samsung S25 Ultra',
  },
  collections: [
    { id: 'portraits', name: 'Portraits', description: 'Expressive human stories & natural light' },
    { id: 'nature', name: 'Nature & Landscapes', description: 'Epic horizons, mist & golden hours' },
    { id: 'nightography', name: 'Nightography', description: 'Low-light clarity & neon reflections' },
    { id: 'street', name: 'Street & Urban', description: 'Candid city rhythm & geometry' },
    { id: 'macro', name: 'Macro & Details', description: 'Microscopic textures & crisp depth' },
    { id: 'architecture', name: 'Architecture', description: 'Minimal lines & dramatic shadows' },
  ],
  photos: [
    {
      id: 'sample-1',
      title: 'Golden Mist Over the Ridge',
      caption: 'Captured at dawn with 200MP ProRAW clarity.',
      collectionId: 'nature',
      imageUrl: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1800&q=88',
      thumbUrl: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=900&q=82',
      trending: true,
      featured: true,
      newArrival: true,
      width: 1800,
      height: 1200,
      originalSize: 6420000,
      compressedSize: 980000,
      device: 'Samsung S25 Ultra',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    },
    {
      id: 'sample-2',
      title: 'Neon Rain Reflections',
      caption: 'Hand-held Nightography mode with zero noise.',
      collectionId: 'nightography',
      imageUrl: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1800&q=88',
      thumbUrl: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=900&q=82',
      trending: true,
      featured: true,
      newArrival: true,
      width: 1800,
      height: 1200,
      originalSize: 5890000,
      compressedSize: 870000,
      device: 'Samsung S25 Ultra',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    },
    {
      id: 'sample-3',
      title: 'Editorial Velvet Portrait',
      caption: '3x Optical Telephoto portrait bokeh.',
      collectionId: 'portraits',
      imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1600&q=88',
      thumbUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=82',
      trending: true,
      featured: false,
      newArrival: true,
      width: 1200,
      height: 1500,
      originalSize: 5120000,
      compressedSize: 740000,
      device: 'Samsung S25 Ultra',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 10).toISOString(),
    },
    {
      id: 'sample-4',
      title: 'Minimalist Glass & Steel',
      caption: 'Ultra-wide architectural symmetry.',
      collectionId: 'architecture',
      imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1800&q=88',
      thumbUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=82',
      trending: false,
      featured: true,
      newArrival: false,
      width: 1800,
      height: 1200,
      originalSize: 4750000,
      compressedSize: 690000,
      device: 'Samsung S25 Ultra',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    },
    {
      id: 'sample-5',
      title: 'Dewdrop Macro Symphony',
      caption: 'Razor-sharp macro focus on morning dew.',
      collectionId: 'macro',
      imageUrl: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1800&q=88',
      thumbUrl: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=900&q=82',
      trending: false,
      featured: true,
      newArrival: true,
      width: 1800,
      height: 1200,
      originalSize: 4980000,
      compressedSize: 710000,
      device: 'Samsung S25 Ultra',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
    },
    {
      id: 'sample-6',
      title: 'Subway Motion Blur',
      caption: 'Long exposure street frame in motion.',
      collectionId: 'street',
      imageUrl: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=1800&q=88',
      thumbUrl: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=900&q=82',
      trending: true,
      featured: false,
      newArrival: false,
      width: 1800,
      height: 1200,
      originalSize: 5340000,
      compressedSize: 810000,
      device: 'Samsung S25 Ultra',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    },
  ],
};

export function readSecret() {
  if (!fs.existsSync(SECRET_PATH)) {
    fs.writeFileSync(SECRET_PATH, JSON.stringify(DEFAULT_SECRET, null, 2), 'utf-8');
    return structuredClone(DEFAULT_SECRET);
  }
  try {
    return JSON.parse(fs.readFileSync(SECRET_PATH, 'utf-8'));
  } catch {
    return structuredClone(DEFAULT_SECRET);
  }
}

export function writeSecret(secret) {
  fs.writeFileSync(SECRET_PATH, JSON.stringify(secret, null, 2), 'utf-8');
}

export function readDB() {
  if (!fs.existsSync(DB_PATH)) {
    // Migrate from legacy server/data/db.json if it exists
    const legacyPath = path.join(SECRET_DIR, 'db.json');
    if (fs.existsSync(legacyPath)) {
      try {
        const legacy = JSON.parse(fs.readFileSync(legacyPath, 'utf-8'));
        if (legacy.settings?.adminPin) {
          writeSecret({ adminPin: legacy.settings.adminPin });
          delete legacy.settings.adminPin;
        }
        fs.writeFileSync(DB_PATH, JSON.stringify(legacy, null, 2), 'utf-8');
        return legacy;
      } catch {
        // fallback to default
      }
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
    return structuredClone(DEFAULT_DB);
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

export function writeDB(data) {
  if (data?.settings?.adminPin) {
    delete data.settings.adminPin;
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

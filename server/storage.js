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
  adminEmail: 'tareldotin@gmail.com',
  adminPassword: 'Jbjibin70',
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
    imageUrl: '',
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
  photos: [],
};

export function readSecret() {
  if (!fs.existsSync(SECRET_PATH)) {
    fs.writeFileSync(SECRET_PATH, JSON.stringify(DEFAULT_SECRET, null, 2), 'utf-8');
    return structuredClone(DEFAULT_SECRET);
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(SECRET_PATH, 'utf-8'));
    if (!parsed.adminEmail || !parsed.adminPassword) {
      const migrated = {
        adminEmail: parsed.adminEmail || DEFAULT_SECRET.adminEmail,
        adminPassword: parsed.adminPassword || DEFAULT_SECRET.adminPassword,
      };
      fs.writeFileSync(SECRET_PATH, JSON.stringify(migrated, null, 2), 'utf-8');
      return migrated;
    }
    return parsed;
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

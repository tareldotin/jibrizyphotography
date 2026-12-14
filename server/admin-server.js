import express from 'express';
import compression from 'compression';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_ADMIN_DIR = path.join(__dirname, '..', 'dist-admin');

const app = express();
const ADMIN_PORT = Number(process.env.ADMIN_PORT) || 4000;

app.use(compression());
app.use(express.static(DIST_ADMIN_DIR));
app.get('*', (_req, res) => {
  res.sendFile(path.join(DIST_ADMIN_DIR, 'admin.html'));
});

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

app.listen(ADMIN_PORT, '0.0.0.0', () => {
  const ips = getLocalIPs();
  console.log('\n🔐 Jibrizy Separate Admin Studio Running!');
  console.log(`   Local:   http://localhost:${ADMIN_PORT}`);
  for (const ip of ips) {
    console.log(`   Network: http://${ip}:${ADMIN_PORT}  (Open on Phone / Tablet / Any Device)`);
  }
  console.log('');
});

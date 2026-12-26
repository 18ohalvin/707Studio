import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import zlib from 'zlib';
import { testDbConnection, getDbStatus } from './db.js';
import { mailerStatus } from './mailer.js';
import { authRouter, requireAuth, activeAccountGuard } from './auth.js';
import { brandsRouter } from './routes/brands.js';
import { usersRouter } from './routes/users.js';
import { pagesRouter } from './routes/pages.js';
import { templatesRouter } from './routes/templates.js';
import { submissionsRouter, startReminderScheduler } from './routes/submissions.js';
import { gateGuard } from './gateGuard.js';
import { gateAccountsRouter } from './routes/gateAccounts.js';
import { mediaRouter } from './routes/media.js';
import { notificationsRouter } from './routes/notifications.js';
import { rememberBaseUrl } from './publicUrl.js';
import { whatsappRouter } from './routes/whatsapp.js';
import { menuAvailabilityRouter } from './routes/menuAvailability.js';
import { walletRouter } from './routes/wallet.js';
import { aiRouter } from './routes/ai.js';
import { autoRestoreSessions, sendBaileysMessage, shutdownWhatsApp } from './baileysManager.js';
import { setBaileysDispatcher } from './queueHelpers.js';
import { resolveUploadDir } from './uploads.js';
import { imageVariantMiddleware } from './imageVariants.js';
import { renderIndexWithOgMeta } from './ogMeta.js';
import { setupPresenceWebSocket, presenceRouter } from './presence.js';

// Wire authentic Baileys socket dispatcher to queue notifications
setBaileysDispatcher(sendBaileysMessage);

dotenv.config();
if (!process.env.GEMINI_API_KEY) {
  dotenv.config({ path: path.resolve(process.cwd(), 'server/.env') });
}
if (!process.env.GEMINI_API_KEY) {
  dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
}

const app = express();
const PORT = Number(process.env.PORT) || 3001;

const uploadDir = resolveUploadDir();
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use(cors());
// Images arrive base64-encoded, which is ~33% larger than the file, so 50mb
// rejected any picture over roughly 37 MB outright. Raised so file size is not
// the cap; the practical ceiling is now upload time against the proxy's 60s
// timeout, not an artificial byte limit.
app.use(express.json({ limit: '200mb' }));
app.use(express.urlencoded({ limit: '200mb', extended: true }));
app.use((req, _res, next) => { rememberBaseUrl(req); next(); });
// /uploads/<file>?w=<width> serves a resized AVIF/WebP version (see imageVariants.ts);
// without ?w the original file. Upload names are unique and never reused, so
// both can be cached by browsers for a year.
app.use('/uploads', imageVariantMiddleware(uploadDir));
app.use('/uploads', express.static(uploadDir, {
  // The .variants cache is reached through ?w= only, not by its own path.
  dotfiles: 'ignore',
  setHeaders: (res) => res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
}));
// In local dev, redirect missing /uploads/* files read-only to live production so synced snapshots render all media cleanly.
if (process.env.NODE_ENV !== 'production') {
  const liveMediaBase = (process.env.LIVE_MEDIA_FALLBACK_URL || 'https://events.707.co.id').replace(/\/+$/, '');
  app.use('/uploads', (req, res) => {
    res.redirect(302, `${liveMediaBase}/uploads${req.url}`);
  });
}

// API Health Check — reports the database too. The pool falls back to
// in-memory storage when Postgres is unreachable, which looks healthy from the
// outside while silently dropping every write on restart, so surface it here.
app.get('/api/health', (req, res) => {
  const db = getDbStatus();
  const mail = mailerStatus();
  res.json({
    status: db.isConnected ? 'ok' : 'degraded',
    project: '707 Activation Builder API',
    database: db.isConnected ? 'connected' : 'disconnected (in-memory fallback — data will be lost)',
    mailer: {
      enabled: mail.enabled,
      configured: mail.configured
    },
    timestamp: new Date().toISOString()
  });
});

// Compress large /api JSON/text payloads (>= 2 KB) with gzip when supported by the client.
// Wraps res.send (not res.json) so gateGuard's JSON scrubbing runs before serialization & compression.
const GZIP_MIN_BYTES = 2048;
app.use('/api', (req, res, next) => {
  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  if (!/\bgzip\b/i.test(acceptEncoding)) return next();

  const originalSend = res.send.bind(res);
  res.send = ((body?: any) => {
    if (
      res.headersSent ||
      res.statusCode < 200 ||
      res.statusCode === 204 ||
      res.statusCode === 304 ||
      res.getHeader('Content-Encoding')
    ) {
      return originalSend(body);
    }
    const buf = Buffer.isBuffer(body)
      ? body
      : typeof body === 'string'
        ? Buffer.from(body, 'utf8')
        : null;
    if (!buf || buf.length < GZIP_MIN_BYTES) {
      return originalSend(body);
    }
    const contentType = String(res.getHeader('Content-Type') || '');
    if (contentType && !/json|text|javascript|xml|svg/i.test(contentType)) {
      return originalSend(body);
    }
    res.setHeader('Vary', 'Accept-Encoding');
    zlib.gzip(buf, { level: zlib.constants.Z_BEST_SPEED }, (err, compressed) => {
      if (err || res.headersSent) {
        if (!res.headersSent) originalSend(body);
        return;
      }
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Content-Length', String(compressed.length));
      originalSend(compressed);
    });
    return res;
  }) as typeof res.send;
  next();
});

// Gate-security accounts reach the door scanner and nothing else (checked before any route).
app.use('/api', activeAccountGuard);
app.use('/api', gateGuard);

// Superadmin verification endpoint
app.use('/api/auth', authRouter);

// Studio & Brand Activation Endpoints
// Protected routes require authentication inside each router; public endpoints
// like published drop canvas pages (GET /api/pages/:brandSlug/:pageSlug) and
// raffle entries (POST /api/submissions) are open to public mobile visitors.
app.use('/api/brands', brandsRouter);
app.use('/api/users', requireAuth, usersRouter);
app.use('/api/gate-accounts', requireAuth, gateAccountsRouter);
app.use('/api/pages', pagesRouter);
app.use('/api/templates', requireAuth, templatesRouter);
app.use('/api/submissions', submissionsRouter);
app.use('/api/whatsapp', requireAuth, whatsappRouter);
app.use('/api/menu-availability', menuAvailabilityRouter);
app.use('/api/wallet', walletRouter);
app.use('/api/media', requireAuth, mediaRouter);
app.use('/api/notifications', requireAuth, notificationsRouter);
app.use('/api/ai', requireAuth, aiRouter);
app.use('/api/presence', presenceRouter);

// Any unmatched /api path must fail as JSON. Letting it fall through to the SPA
// would answer an API call with HTML and turn a plain 404 into a confusing
// client-side parse error.
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Unknown API endpoint' });
});

// ----------------------------------------------------
// Serve the built frontend (single container, single domain)
// ----------------------------------------------------
const candidateDirs = [
  path.resolve(process.cwd(), 'public/app'),
  path.resolve(process.cwd(), 'dist'),
  path.resolve(process.cwd(), '../dist'),
  path.resolve(process.cwd(), '../public/app')
];
const distDir = candidateDirs.find(d => fs.existsSync(d) && fs.existsSync(path.join(d, 'index.html'))) || candidateDirs[0];

if (fs.existsSync(distDir)) {
  // Hashed asset filenames can be cached hard; index.html is the manifest that
  // points at them and must never be cached, or a browser stays pinned to a
  // previous build after a deploy.
  app.use(
    '/assets',
    express.static(path.join(distDir, 'assets'), {
      setHeaders: (res) => res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
    })
  );

  app.use('/assets', (_req, res) => {
    res.status(404).json({ error: 'Asset not found (stale client build)' });
  });

  app.use(express.static(distDir, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('index.html') || filePath.endsWith('sw.js') || filePath.endsWith('manifest.webmanifest')) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      }
      if (filePath.endsWith('manifest.webmanifest')) {
        res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
      }
    }
  }));

  app.use(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const indexPath = path.join(distDir, 'index.html');
    try {
      const html = await renderIndexWithOgMeta(req, indexPath);
      res.type('html').send(html);
    } catch {
      res.sendFile(indexPath);
    }
  });
} else {
  console.warn(`[Server] No frontend build at ${distDir} — running API only.`);
}

// A deploy stops the old container: release WhatsApp (without logging out) so the new one can take over
for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.on(signal, () => {
    shutdownWhatsApp();
    setTimeout(() => process.exit(0), 500);
  });
}

// Start Server
async function startServer() {
  await testDbConnection();
  void autoRestoreSessions();
  startReminderScheduler();
  // The database may come up after the server (a deploy restarts both): keep looking for
  // linked phones until it has, so the WhatsApp link is not left down until someone re-scans.
  if (!getDbStatus().isConnected) {
    let restoreTries = 0;
    const restoreTimer = setInterval(() => {
      restoreTries++;
      if (getDbStatus().isConnected) {
        clearInterval(restoreTimer);
        void autoRestoreSessions();
      } else if (restoreTries >= 60) {
        clearInterval(restoreTimer);
      }
    }, 5000);
  }
  const httpServer = http.createServer(app);
  setupPresenceWebSocket(httpServer);

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`[707 Activation Server] Running on port ${PORT}`);
    console.log(`[707 Activation Server] Uploads directory: ${uploadDir}`);
    console.log(`[707 Activation Server] WebSocket Presence mounted on /ws/presence`);
  });
}

startServer();

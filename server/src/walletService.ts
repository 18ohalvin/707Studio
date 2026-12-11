import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { pool, getDbStatus } from './db.js';
import { LOGO_707_PNG_BASE64 } from './brandLogo.js';

const execFileAsync = promisify(execFile);

export interface WalletPassData {
  submissionId: string;
  pageId: string;
  ticketCode: string;
  campaignTitle: string;
  brandSlug: string;
  guestName: string;
  guestType: string;
  venue: string;
  eventDate: string;
  queueNumber: number;
  servingNumber?: number;
  queueStatusLabel: string;
  wishlistSummary: string;
  livePassUrl: string;
  webServiceBaseUrl: string;
  updatedAt: string;
}

export interface WalletCapabilities {
  apple: boolean;
  google: boolean;
}

function readEnvPemOrFile(pemEnv?: string, base64Env?: string, fileEnv?: string): string {
  const direct = (pemEnv || '').trim();
  if (direct) return direct.replace(/\\n/g, '\n');
  const b64 = (base64Env || '').trim();
  if (b64) {
    try {
      return Buffer.from(b64, 'base64').toString('utf-8');
    } catch { /* ignore */ }
  }
  const filePath = (fileEnv || '').trim();
  if (filePath && fs.existsSync(filePath)) {
    try {
      return fs.readFileSync(filePath, 'utf-8');
    } catch { /* ignore */ }
  }
  return '';
}

function resolveAppleConfig() {
  const passTypeId = String(process.env.APPLE_WALLET_PASS_TYPE_ID || '').trim();
  const teamId = String(process.env.APPLE_WALLET_TEAM_ID || '').trim();
  const orgName = String(process.env.APPLE_WALLET_ORG_NAME || '707').trim();
  const certPem = readEnvPemOrFile(
    process.env.APPLE_WALLET_CERT_PEM,
    process.env.APPLE_WALLET_CERT_BASE64,
    process.env.APPLE_WALLET_CERT_PATH
  );
  const keyPem = readEnvPemOrFile(
    process.env.APPLE_WALLET_KEY_PEM,
    process.env.APPLE_WALLET_KEY_BASE64,
    process.env.APPLE_WALLET_KEY_PATH
  );
  const wwdrPem = readEnvPemOrFile(
    process.env.APPLE_WALLET_WWDR_PEM,
    process.env.APPLE_WALLET_WWDR_BASE64,
    process.env.APPLE_WALLET_WWDR_PATH
  );
  const keyPassphrase = String(process.env.APPLE_WALLET_KEY_PASSPHRASE || '').trim();
  const configured = Boolean(passTypeId && teamId && certPem && keyPem && wwdrPem);
  return { passTypeId, teamId, orgName, certPem, keyPem, wwdrPem, keyPassphrase, configured };
}

function resolveGoogleConfig() {
  const issuerId = String(process.env.GOOGLE_WALLET_ISSUER_ID || '').trim();
  let clientEmail = String(process.env.GOOGLE_WALLET_CLIENT_EMAIL || '').trim();
  let privateKey = String(process.env.GOOGLE_WALLET_PRIVATE_KEY || '').trim().replace(/\\n/g, '\n');

  const rawJson = String(process.env.GOOGLE_WALLET_SERVICE_ACCOUNT_JSON || '').trim();
  if ((!clientEmail || !privateKey) && rawJson) {
    try {
      const parsed = rawJson.startsWith('{')
        ? JSON.parse(rawJson)
        : JSON.parse(Buffer.from(rawJson, 'base64').toString('utf-8'));
      if (parsed.client_email) clientEmail = String(parsed.client_email);
      if (parsed.private_key) privateKey = String(parsed.private_key).replace(/\\n/g, '\n');
    } catch { /* ignore malformed json */ }
  }

  const keyPath = String(process.env.GOOGLE_WALLET_SERVICE_ACCOUNT_PATH || '').trim();
  if ((!clientEmail || !privateKey) && keyPath && fs.existsSync(keyPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(keyPath, 'utf-8'));
      if (parsed.client_email) clientEmail = String(parsed.client_email);
      if (parsed.private_key) privateKey = String(parsed.private_key).replace(/\\n/g, '\n');
    } catch { /* ignore */ }
  }

  const configured = Boolean(issuerId && clientEmail && privateKey.includes('BEGIN'));
  return { issuerId, clientEmail, privateKey, configured };
}

export function getWalletCapabilities(): WalletCapabilities {
  return {
    apple: resolveAppleConfig().configured,
    google: resolveGoogleConfig().configured
  };
}

/* ============================================================================
 * PassKit Authentication Token (HMAC-SHA256 bound to serialNumber)
 * ============================================================================ */

function authSecret(): string {
  return (
    process.env.APPLE_WALLET_AUTH_SECRET ||
    process.env.SESSION_SECRET ||
    process.env.STUDIO_PASSWORD ||
    '707-wallet-passkit-secret'
  );
}

export function passAuthTokenFor(serialNumber: string): string {
  return crypto
    .createHmac('sha256', authSecret())
    .update(`pkpass:${serialNumber.toUpperCase()}`)
    .digest('hex')
    .slice(0, 32);
}

export function verifyPassAuthToken(serialNumber: string, headerVal?: string): boolean {
  const raw = String(headerVal || '').trim();
  const token = raw.replace(/^ApplePass\s+/i, '').trim();
  if (!token) return false;
  const expected = passAuthTokenFor(serialNumber);
  if (token.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}

/* ============================================================================
 * Minimal Spec-Compliant PKZIP Builder (Store mode + IEEE CRC-32)
 * ============================================================================ */

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZipBuffer(files: Record<string, Buffer>): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const [name, data] of Object.entries(files)) {
    const nameBuf = Buffer.from(name, 'utf-8');
    const checksum = crc32(data);
    const size = data.length;

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); // local file header signature
    localHeader.writeUInt16LE(20, 4);         // version needed
    localHeader.writeUInt16LE(0, 6);          // flags
    localHeader.writeUInt16LE(0, 8);          // compression: store (0)
    localHeader.writeUInt16LE(0, 10);         // mod time
    localHeader.writeUInt16LE(0, 12);         // mod date
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(size, 18);
    localHeader.writeUInt32LE(size, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, data);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0); // central dir header signature
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(0, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(size, 20);
    centralHeader.writeUInt32LE(size, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + size;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  const count = Object.keys(files).length;
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(count, 8);
  eocd.writeUInt16LE(count, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDir, eocd]);
}

/* ============================================================================
 * Apple Wallet (.pkpass) Builder
 * ============================================================================ */

let cachedAppleIcons: { icon: Buffer; icon2x: Buffer; logo: Buffer; logo2x: Buffer } | null = null;

async function getApplePassIcons() {
  if (cachedAppleIcons) return cachedAppleIcons;
  const baseLogo = Buffer.from(LOGO_707_PNG_BASE64, 'base64');
  try {
    const sharpMod: any = await import('sharp');
    const sharpFn = sharpMod.default || sharpMod;
    // Invert dark 707 mark to crisp white for our monochrome #111111 pass header
    const whiteLogoPng = await sharpFn(baseLogo)
      .ensureAlpha()
      .negate({ alpha: false })
      .png()
      .toBuffer();

    const makeSquareIcon = async (size: number) => {
      const inner = await sharpFn(whiteLogoPng)
        .resize({ width: Math.round(size * 0.78), height: Math.round(size * 0.78), fit: 'inside' })
        .png()
        .toBuffer();
      return sharpFn({
        create: { width: size, height: size, channels: 4, background: { r: 17, g: 17, b: 17, alpha: 1 } }
      })
        .composite([{ input: inner, gravity: 'center' }])
        .png()
        .toBuffer();
    };

    const [icon, icon2x, logo, logo2x] = await Promise.all([
      makeSquareIcon(29),
      makeSquareIcon(58),
      sharpFn(whiteLogoPng).resize({ width: 120, height: 42, fit: 'inside' }).png().toBuffer(),
      sharpFn(whiteLogoPng).resize({ width: 240, height: 84, fit: 'inside' }).png().toBuffer()
    ]);

    cachedAppleIcons = { icon, icon2x, logo, logo2x };
    return cachedAppleIcons;
  } catch {
    // Graceful fallback if native sharp binary is unavailable on host runtime
    cachedAppleIcons = { icon: baseLogo, icon2x: baseLogo, logo: baseLogo, logo2x: baseLogo };
    return cachedAppleIcons;
  }
}

export async function buildApplePkpassBuffer(pass: WalletPassData): Promise<Buffer> {
  const cfg = resolveAppleConfig();
  if (!cfg.configured) {
    throw new Error('Apple Wallet signing credentials are not configured on the server.');
  }

  const serialNumber = pass.ticketCode.toUpperCase();
  const isQueue = pass.queueNumber > 0;
  const queueLabel = isQueue ? `#${String(pass.queueNumber).padStart(3, '0')}` : serialNumber;

  const passJson: Record<string, any> = {
    formatVersion: 1,
    passTypeIdentifier: cfg.passTypeId,
    serialNumber,
    teamIdentifier: cfg.teamId,
    organizationName: cfg.orgName,
    description: `${pass.campaignTitle || '707 Event'} Pass`,
    backgroundColor: 'rgb(17, 17, 17)',
    foregroundColor: 'rgb(255, 255, 255)',
    labelColor: 'rgb(163, 163, 163)',
    logoText: (pass.campaignTitle || '707').slice(0, 32).toUpperCase(),
    barcode: {
      format: 'PKBarcodeFormatQR',
      message: serialNumber,
      messageEncoding: 'iso-8859-1',
      altText: serialNumber
    },
    barcodes: [
      {
        format: 'PKBarcodeFormatQR',
        message: serialNumber,
        messageEncoding: 'iso-8859-1',
        altText: serialNumber
      }
    ],
    generic: {
      headerFields: [
        {
          key: 'tier',
          label: 'ACCESS',
          value: (pass.guestType || 'PUBLIC').toUpperCase()
        }
      ],
      primaryFields: [
        {
          key: 'primary',
          label: isQueue ? 'QUEUE NUMBER' : 'ACCESS ID',
          value: queueLabel,
          changeMessage: isQueue ? 'Queue update: %@' : undefined
        }
      ],
      secondaryFields: [
        {
          key: 'guest',
          label: 'GUEST',
          value: (pass.guestName || 'Guest').toUpperCase()
        },
        ...(isQueue
          ? [{
              key: 'status',
              label: 'STATUS',
              value: pass.queueStatusLabel.toUpperCase(),
              changeMessage: 'Queue status updated: %@'
            }]
          : [])
      ],
      auxiliaryFields: [
        ...(pass.venue ? [{ key: 'venue', label: 'VENUE', value: pass.venue.toUpperCase() }] : []),
        ...(pass.eventDate ? [{ key: 'date', label: 'DATE', value: pass.eventDate.toUpperCase() }] : []),
        ...(isQueue ? [{ key: 'code', label: 'ACCESS ID', value: serialNumber }] : [])
      ],
      backFields: [
        ...(pass.livePassUrl
          ? [{
              key: 'liveUrl',
              label: 'LIVE QUEUE & MENU',
              value: `Open your live pass & wishlist:\n${pass.livePassUrl}`
            }]
          : []),
        ...(pass.wishlistSummary
          ? [{
              key: 'wishlist',
              label: 'MY MENU WISHLIST',
              value: pass.wishlistSummary
            }]
          : []),
        {
          key: 'accessId',
          label: 'ACCESS ID',
          value: serialNumber
        },
        {
          key: 'instructions',
          label: 'AT THE COUNTER',
          value: 'Show this QR code to staff when your turn is called. Open the Live Queue link above anytime to update your wishlist.'
        }
      ]
    }
  };

  if (pass.webServiceBaseUrl && /^https:\/\//i.test(pass.webServiceBaseUrl)) {
    passJson.webServiceURL = `${pass.webServiceBaseUrl.replace(/\/$/, '')}/api/wallet/apple`;
    passJson.authenticationToken = passAuthTokenFor(serialNumber);
  }

  const icons = await getApplePassIcons();
  const files: Record<string, Buffer> = {
    'pass.json': Buffer.from(JSON.stringify(passJson, null, 2), 'utf-8'),
    'icon.png': icons.icon,
    'icon@2x.png': icons.icon2x,
    'logo.png': icons.logo,
    'logo@2x.png': icons.logo2x
  };

  const manifest: Record<string, string> = {};
  for (const [name, buf] of Object.entries(files)) {
    manifest[name] = crypto.createHash('sha1').update(buf).digest('hex');
  }
  const manifestBuf = Buffer.from(JSON.stringify(manifest, null, 2), 'utf-8');
  files['manifest.json'] = manifestBuf;

  // Sign manifest.json with detached DER PKCS#7 signature via OpenSSL
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), '707-pkpass-'));
  try {
    const manifestPath = path.join(tmpDir, 'manifest.json');
    const certPath = path.join(tmpDir, 'signer.pem');
    const keyPath = path.join(tmpDir, 'signer.key');
    const wwdrPath = path.join(tmpDir, 'wwdr.pem');
    const sigPath = path.join(tmpDir, 'signature');

    fs.writeFileSync(manifestPath, manifestBuf);
    fs.writeFileSync(certPath, cfg.certPem, { mode: 0o600 });
    fs.writeFileSync(keyPath, cfg.keyPem, { mode: 0o600 });
    fs.writeFileSync(wwdrPath, cfg.wwdrPem, { mode: 0o600 });

    const args = [
      'smime',
      '-binary',
      '-sign',
      '-certfile', wwdrPath,
      '-signer', certPath,
      '-inkey', keyPath,
      '-in', manifestPath,
      '-out', sigPath,
      '-outform', 'DER'
    ];
    if (cfg.keyPassphrase) {
      args.push('-passin', `pass:${cfg.keyPassphrase}`);
    }
    await execFileAsync('openssl', args);
    files['signature'] = fs.readFileSync(sigPath);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  return buildZipBuffer(files);
}

/* ============================================================================
 * Google Wallet (RS256 Signed Save-to-Wallet JWT + Live Object Patch)
 * ============================================================================ */

function base64UrlEncode(input: string | Buffer): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf-8') : input;
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function googleWalletIds(issuerId: string, pageId: string, ticketCode: string) {
  const cleanPage = pageId.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 48);
  const cleanCode = ticketCode.replace(/[^a-zA-Z0-9._-]/g, '_').toUpperCase();
  return {
    classId: `${issuerId}.707_${cleanPage}`,
    objectId: `${issuerId}.707_${cleanPage}_${cleanCode}`
  };
}

export function buildGoogleWalletSaveUrl(pass: WalletPassData, origin?: string): string {
  const cfg = resolveGoogleConfig();
  if (!cfg.configured) {
    throw new Error('Google Wallet credentials are not configured on the server.');
  }

  const serialNumber = pass.ticketCode.toUpperCase();
  const isQueue = pass.queueNumber > 0;
  const queueLabel = isQueue ? `#${String(pass.queueNumber).padStart(3, '0')}` : serialNumber;
  const { classId, objectId } = googleWalletIds(cfg.issuerId, pass.pageId, serialNumber);

  const textModulesData: Array<{ id: string; header: string; body: string }> = [
    { id: 'guest', header: 'GUEST', body: (pass.guestName || 'Guest').toUpperCase() },
    { id: 'access_id', header: 'ACCESS ID', body: serialNumber }
  ];
  if (isQueue) {
    textModulesData.push({ id: 'queue_status', header: 'QUEUE STATUS', body: pass.queueStatusLabel.toUpperCase() });
  }
  if (pass.venue) {
    textModulesData.push({ id: 'venue', header: 'VENUE', body: pass.venue.toUpperCase() });
  }
  if (pass.eventDate) {
    textModulesData.push({ id: 'event_date', header: 'DATE', body: pass.eventDate.toUpperCase() });
  }
  if (pass.wishlistSummary) {
    textModulesData.push({ id: 'wishlist', header: 'MY WISHLIST', body: pass.wishlistSummary });
  }

  const genericObject: Record<string, any> = {
    id: objectId,
    classId,
    state: 'ACTIVE',
    hexBackgroundColor: '#111111',
    cardTitle: {
      defaultValue: { language: 'en-US', value: (pass.campaignTitle || '707 Event').toUpperCase() }
    },
    subheader: {
      defaultValue: { language: 'en-US', value: (pass.guestType || 'PUBLIC').toUpperCase() }
    },
    header: {
      defaultValue: { language: 'en-US', value: isQueue ? `QUEUE ${queueLabel}` : serialNumber }
    },
    barcode: {
      type: 'QR_CODE',
      value: serialNumber,
      alternateText: serialNumber
    },
    textModulesData,
    ...(pass.livePassUrl
      ? {
          linksModuleData: {
            uris: [
              {
                uri: pass.livePassUrl,
                description: 'Open Live Queue & Menu Wishlist',
                id: 'live_queue_link'
              }
            ]
          }
        }
      : {})
  };

  const genericClass = {
    id: classId,
    classTemplateInfo: {
      cardTemplateOverride: {
        cardRowTemplateInfos: [
          {
            twoItems: {
              startItem: { firstValue: { fields: [{ fieldPath: "object.textModulesData['guest']" }] } },
              endItem: { firstValue: { fields: [{ fieldPath: isQueue ? "object.textModulesData['queue_status']" : "object.textModulesData['access_id']" }] } }
            }
          }
        ]
      }
    }
  };

  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: cfg.clientEmail,
    aud: 'google',
    origins: origin ? [origin] : [],
    typ: 'savetowallet',
    iat: now,
    payload: {
      genericClasses: [genericClass],
      genericObjects: [genericObject]
    }
  };

  const headerB64 = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payloadB64 = base64UrlEncode(JSON.stringify(claims));
  const signingInput = `${headerB64}.${payloadB64}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = base64UrlEncode(signer.sign(cfg.privateKey));

  return `https://pay.google.com/gp/v/save/${signingInput}.${signature}`;
}

/* ============================================================================
 * Apple PassKit Device Registration Store (DB or JSON fallback)
 * ============================================================================ */

interface WalletRegistration {
  device_id: string;
  push_token: string;
  pass_type_id: string;
  serial_number: string;
  updated_at: string;
}

const REG_FILE = path.resolve(process.cwd(), 'data/wallet-registrations.json');
let regTableReady = false;
let memRegs: WalletRegistration[] = [];
let memRegsLoaded = false;

function loadMemRegs() {
  if (memRegsLoaded) return;
  try {
    if (fs.existsSync(REG_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(REG_FILE, 'utf-8'));
      if (Array.isArray(parsed)) memRegs = parsed;
    }
  } catch { /* ignore */ }
  memRegsLoaded = true;
}

function saveMemRegs() {
  try {
    fs.mkdirSync(path.dirname(REG_FILE), { recursive: true });
    fs.writeFileSync(REG_FILE, JSON.stringify(memRegs, null, 2), 'utf-8');
  } catch { /* ignore */ }
}

async function ensureWalletRegTable() {
  if (regTableReady) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS wallet_registrations (
      device_id TEXT NOT NULL,
      pass_type_id TEXT NOT NULL,
      serial_number TEXT NOT NULL,
      push_token TEXT NOT NULL,
      updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (device_id, pass_type_id, serial_number)
    );
  `);
  regTableReady = true;
}

export async function registerAppleDevice(
  deviceId: string,
  passTypeId: string,
  serialNumber: string,
  pushToken: string
): Promise<'created' | 'updated'> {
  const sn = serialNumber.toUpperCase();
  if (getDbStatus().isConnected) {
    await ensureWalletRegTable();
    const existing = await pool.query(
      `SELECT 1 FROM wallet_registrations WHERE device_id = $1 AND pass_type_id = $2 AND serial_number = $3`,
      [deviceId, passTypeId, sn]
    );
    await pool.query(
      `INSERT INTO wallet_registrations (device_id, pass_type_id, serial_number, push_token, updated_at)
       VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (device_id, pass_type_id, serial_number)
       DO UPDATE SET push_token = EXCLUDED.push_token, updated_at = NOW()`,
      [deviceId, passTypeId, sn, pushToken]
    );
    return existing.rowCount ? 'updated' : 'created';
  }
  loadMemRegs();
  const idx = memRegs.findIndex(r => r.device_id === deviceId && r.pass_type_id === passTypeId && r.serial_number === sn);
  const entry: WalletRegistration = {
    device_id: deviceId,
    pass_type_id: passTypeId,
    serial_number: sn,
    push_token: pushToken,
    updated_at: new Date().toISOString()
  };
  if (idx >= 0) {
    memRegs[idx] = entry;
    saveMemRegs();
    return 'updated';
  }
  memRegs.push(entry);
  saveMemRegs();
  return 'created';
}

export async function unregisterAppleDevice(deviceId: string, passTypeId: string, serialNumber: string): Promise<void> {
  const sn = serialNumber.toUpperCase();
  if (getDbStatus().isConnected) {
    await ensureWalletRegTable();
    await pool.query(
      `DELETE FROM wallet_registrations WHERE device_id = $1 AND pass_type_id = $2 AND serial_number = $3`,
      [deviceId, passTypeId, sn]
    );
    return;
  }
  loadMemRegs();
  memRegs = memRegs.filter(r => !(r.device_id === deviceId && r.pass_type_id === passTypeId && r.serial_number === sn));
  saveMemRegs();
}

export async function listAppleSerialsForDevice(deviceId: string, passTypeId: string): Promise<string[]> {
  if (getDbStatus().isConnected) {
    await ensureWalletRegTable();
    const r = await pool.query(
      `SELECT serial_number FROM wallet_registrations WHERE device_id = $1 AND pass_type_id = $2`,
      [deviceId, passTypeId]
    );
    return r.rows.map(row => String(row.serial_number));
  }
  loadMemRegs();
  return memRegs
    .filter(r => r.device_id === deviceId && r.pass_type_id === passTypeId)
    .map(r => r.serial_number);
}

import crypto from 'crypto';

const TOKEN_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

export interface ServerVipConfig {
  enabled: boolean;
  token: string;
  vipLabel: string;
}

export function resolveServerVipLabel(raw?: unknown): string {
  const cleaned = String(raw ?? '').trim().slice(0, 24);
  return cleaned || 'VIP';
}

export function generateServerVipToken(length = 12): string {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += TOKEN_ALPHABET[bytes[i] % TOKEN_ALPHABET.length];
  }
  return out;
}

export function isValidVipToken(candidate: string, expected: string): boolean {
  const a = String(candidate || '').trim();
  const b = String(expected || '').trim();
  if (!a || !b) return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function findPassWidget(pages?: any[] | null, fallbackTree?: any[] | null): any | null {
  const list = Array.isArray(pages) ? pages : [];
  for (const p of list) {
    if (!p || p.kind === 'ticket' || p.kind === 'email') continue;
    const w = (Array.isArray(p.widget_tree) ? p.widget_tree : []).find(
      (x: any) => x && (x.type === 'GuestEPass' || x.type === 'LiveQueuePass')
    );
    if (w) return w;
  }
  if (Array.isArray(fallbackTree)) {
    const w = fallbackTree.find(
      (x: any) => x && (x.type === 'GuestEPass' || x.type === 'LiveQueuePass')
    );
    if (w) return w;
  }
  return null;
}

export function extractProjectVipConfig(project: any): ServerVipConfig {
  if (!project || typeof project !== 'object') {
    return { enabled: false, token: '', vipLabel: 'VIP' };
  }
  const pass = findPassWidget(project.pages, project.widget_tree);
  const props = pass?.props || {};
  return {
    enabled: Boolean(props.vipAccessEnabled),
    token: String(props.vipToken || '').trim(),
    vipLabel: resolveServerVipLabel(props.vipLabel)
  };
}

function stripVipTokenFromWidgets(tree: any): any {
  if (!Array.isArray(tree)) return tree;
  return tree.map((w: any) => {
    if (!w || typeof w !== 'object') return w;
    if ((w.type === 'GuestEPass' || w.type === 'LiveQueuePass') && w.props && 'vipToken' in w.props) {
      const { vipToken, ...cleanProps } = w.props;
      return { ...w, props: cleanProps };
    }
    return w;
  });
}

/**
 * Strips the secret VIP token from public payloads and removes private VIP-only
 * pages when the visitor has not presented a verified ?vip=<token>.
 */
export function sanitizePublicProjectForAudience(publicPage: any, vipVerified: boolean): any {
  if (!publicPage || typeof publicPage !== 'object') return publicPage;
  const rawPages = Array.isArray(publicPage.pages) ? publicPage.pages : null;
  const cleanedPages = rawPages
    ? rawPages
        .filter((p: any) => vipVerified || p?.audience !== 'vip')
        .map((p: any) => ({
          ...p,
          widget_tree: stripVipTokenFromWidgets(p?.widget_tree)
        }))
    : rawPages;

  return {
    ...publicPage,
    ...(cleanedPages ? { pages: cleanedPages } : {}),
    widget_tree: stripVipTokenFromWidgets(publicPage.widget_tree),
    vip_verified: vipVerified
  };
}

export function setVipTokenInContainer(container: any, nextToken: string): boolean {
  if (!container || typeof container !== 'object') return false;
  let updated = false;
  if (Array.isArray(container.pages)) {
    for (const p of container.pages) {
      if (!p || !Array.isArray(p.widget_tree)) continue;
      for (const w of p.widget_tree) {
        if (w && (w.type === 'GuestEPass' || w.type === 'LiveQueuePass')) {
          w.props = { ...(w.props || {}), vipAccessEnabled: true, vipToken: nextToken };
          updated = true;
        }
      }
    }
  }
  if (Array.isArray(container.widget_tree)) {
    for (const w of container.widget_tree) {
      if (w && (w.type === 'GuestEPass' || w.type === 'LiveQueuePass')) {
        w.props = { ...(w.props || {}), vipAccessEnabled: true, vipToken: nextToken };
        updated = true;
      }
    }
  }
  return updated;
}

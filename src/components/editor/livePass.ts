import type { InjectionKey } from 'vue';

/** A session/option the guest picked, as printed under "Access valid for". */
export interface PassSession {
  label: string;
  sublabel?: string;
  description?: string;
}

/** Answer key that carries the guest's picked sessions in the submission. */
export const SESSIONS_ANSWER_KEY = 'Access Valid For';

/** Answer key that carries the guest's F&B menu catalog wishlist in the submission. */
export const WISHLIST_ANSWER_KEY = 'Menu Wishlist';

/** Answer key that carries the guest's custom engraving items in the submission. */
export const ENGRAVING_ANSWER_KEY = 'Engraving Order';

/** A single custom engraving item (text + selected font) carried into the Queue Pass & Hub. */
export interface PassEngravingItem {
  id: string;
  text: string;
  fontId: string;
  fontName: string;
  fontFamily: string;
  note?: string;
}

/** A single wishlisted item + size + quantity carried into the Queue Pass & Cashier Scanner. */
export interface PassWishlistItem {
  key: string;
  itemId: string;
  itemName: string;
  imageUrl?: string;
  variantId: string | null;
  variantLabel: string;
  price: string;
  qty: number;
}

/**
 * The guest's real e-pass on a published page, provided by PublicDropView and
 * read by the GuestEPass widget. Kept apart from the widget props so the pass
 * never shows the editor's placeholder Access ID as if it were a real one —
 * a guest holding that code would be turned away at the door.
 */
export interface LivePassState {
  status: 'idle' | 'pending' | 'ready' | 'error';
  /** Server-issued Access ID. */
  code: string;
  /** The guest as recorded by the server — what the door staff will see too. */
  guestName: string;
  email: string;
  phone?: string;
  guestType: string;
  /** Verified database columns (e.g. ID, Job Position, Organization, Branch) printed on the Pass & PDF Ticket. */
  extraDetails?: Array<{ label: string; value: string }>;
  /** Registered, but on the waitlist: no place yet, and the door will not admit the code. */
  waitlisted: boolean;
  /** Sessions the guest picked, as recorded — the pass and its PDF print exactly these. */
  sessions: PassSession[];
  /** Live F&B wishlist attached to this guest's pass (editable while waiting in queue). */
  wishlist?: PassWishlistItem[];
  updateWishlist?: (items: PassWishlistItem[]) => Promise<void>;
  /** Confirmed custom engraving items attached to this guest's pass. */
  engravingOrder?: PassEngravingItem[];
  /** Direct shareable URL (?code=...) that reopens this exact live pass anytime. */
  passUrl?: string;
  /** Which native Wallet providers have live signing credentials configured on the server. */
  walletCapabilities?: { apple: boolean; google: boolean };
  openAppleWallet?: () => void;
  openGoogleWallet?: () => Promise<void>;
  queueNumber?: number;
  queueStatus?: 'waiting' | 'called' | 'admitted' | 'ready_pickup' | 'completed' | 'expired' | string;
  checkedInAt?: string | null;
  checkedOutAt?: string | null;
  partySize?: number;
  pageId?: string;
  error: string;
  retry: () => void;
}

export const LIVE_PASS_KEY: InjectionKey<LivePassState> = Symbol('livePass');

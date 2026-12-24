export type WidgetType = 
  | 'HeroDrop'
  | 'CountdownTimer'
  | 'RaffleForm'
  | 'RsvpForm'
  | 'LookbookCarousel'
  | 'ProductGrid'
  | 'RulesAccordion'
  | 'LocationCard'
  | 'StickyCtaDrawer'
  | 'VideoPlayer'
  | 'FieldInput'
  | 'RegistrationForm'
  | 'ActionButton'
  | 'TextBanner'
  | 'MultipleChoice'
  | 'ModalOverlay'
  | 'GuestEPass'
  | 'LiveQueuePass'
  /* A guest-data block on the Ticket page (name, Access ID, QR, sessions…). */
  | 'TicketField'
  /* Used by the ticket landing page. No renderer case exists for it yet, so a
     PassCTA widget currently displays nothing — needs a display built before
     it is used on a live page. */
  | 'PassCTA'
  | 'DocumentUpload'
  | 'AccessVerification'
  | 'MenuCatalog'
  | 'EngravingOrder'
  | 'TimeSlotPicker'
  | 'RulesBriefing';

export type RulesBriefingVisualPreset = 'entry_qr' | 'session_timer' | 'venue_rules' | 'sales_final';

export interface RulesBriefingSlide {
  id: string;
  visualPreset: RulesBriefingVisualPreset;
  eyebrow: string;
  title: string;
  subtitle?: string;
  points: string[];
  i18n?: {
    id?: {
      eyebrow?: string;
      title?: string;
      subtitle?: string;
      points?: string[];
    };
  };
}

export interface RulesBriefingProps {
  slides: RulesBriefingSlide[];
  /** Visual & copy preset mode: 'timed_slots' (1-hour slots) or 'daily_pass' (flexible daily entry + re-entry). */
  briefingMode?: 'timed_slots' | 'daily_pass';
  graphicMaxSlots?: number;
  graphicMaxDays?: number;
  graphicOperatingHours?: string;
  nextButtonLabel?: string;
  agreeSlideLabel?: string;
  fullTermsLinkLabel?: string;
  fullTermsTitle?: string;
  fullTermsBody?: string;
  /** Which slide index to preview while designing inside Studio (0..N-1). */
  editorPreviewSlide?: number;
  /** Navigation action after guest completes Slide-to-Agree on the final slide. */
  actionType?: 'next_page' | 'submit';
  targetPageId?: string;
  i18n?: {
    id?: {
      nextButtonLabel?: string;
      agreeSlideLabel?: string;
      fullTermsLinkLabel?: string;
      fullTermsTitle?: string;
      fullTermsBody?: string;
    };
  };
}

export interface TimeSlotPickerProps {
  title?: string;
  subtitle?: string;
  titleTypographyStyle?: 'headline-1' | 'heading-1' | 'heading-2' | 'heading-3' | 'heading-4';
  startDate: string;
  endDate: string;
  startHour: number;
  endHour: number;
  slotDurationMinutes: number;
  limitPlaces?: boolean;
  capacityPerSlot: number | null;
  vipCapacityPerSlot?: number | null;
  limitSlotsPerDay?: boolean;
  maxSlotsPerDay: number;
  vipMaxSlotsPerDay?: number | null;
  autoReleaseNoShow?: boolean;
  noShowReleaseMinutes?: number;
  noShowLateBufferPercent?: number;
  minSelections?: number;
  required?: boolean;
  showRemaining?: boolean;
  hidePastSlots?: boolean;
  waitlistEnabled?: boolean;
  closedDates?: string[];
  closedSlots?: string[];
  slotCapacityOverrides?: Record<string, number>;
  fullSlotHintEnabled?: boolean;
  fullSlotHintLabel?: string;
  fullSlotModalTitle?: string;
  fullSlotModalBody?: string;
  fullSlotModalActionLabel?: string;
  fullSlotModalActionUrl?: string;
  i18n?: {
    id?: {
      title?: string;
      subtitle?: string;
      fullSlotHintLabel?: string;
      fullSlotModalTitle?: string;
      fullSlotModalBody?: string;
      fullSlotModalActionLabel?: string;
    };
  };
}

export interface EngravingFontOption {
  id: string;
  name: string;
  fontFamily: string;
  fontWeight?: number | string;
  fontStyle?: 'normal' | 'italic';
  letterSpacing?: string;
  previewScale?: number;
  summaryScale?: number;
}

export interface EngravingOrderItem {
  id: string;
  text: string;
  fontId: string;
  fontName: string;
  fontFamily: string;
  /** Optional customer note / product description telling the engraver which item receives this text. */
  note?: string;
}

export interface EngravingOrderProps {
  /** Standard widget heading (same pattern as AccessVerification / MenuCatalog). */
  title?: string;
  /** Legacy alias kept in sync with title. */
  headline: string;
  /** Optional subtitle displayed directly beneath the heading. */
  subtitle?: string;
  /** Standard Studio typography preset for the heading. */
  titleTypographyStyle?: 'headline-1' | 'heading-1' | 'heading-2' | 'heading-3' | 'heading-4';
  /** Header text alignment ('center' | 'left'). */
  headerAlign?: 'center' | 'left';
  previewPlaceholder: string;
  inputPlaceholder: string;
  /** Show the optional per-item Note / Product input for telling the engraver which product gets engraved. */
  showNoteInput?: boolean;
  /** Placeholder copy inside the Note / Product to Engraver input box. */
  notePlaceholder?: string;
  fontPickerLabel: string;
  summaryTitle: string;
  addAnotherLabel: string;
  submitLabel: string;
  confirmLabel: string;
  returnLabel: string;
  /** Built-in primary action button style (Submit / Confirm). */
  primaryButtonVariant?: 'black' | 'white' | 'ghost' | 'custom';
  primaryButtonColor?: string;
  /** Built-in secondary action button style (Engrave Another / Return). */
  secondaryButtonVariant?: 'black' | 'white' | 'ghost' | 'custom';
  secondaryButtonColor?: string;
  /** Button placement: pinned to bottom of screen (default) or inline inside page. */
  positionMode?: 'sticky-bottom' | 'in-flow';
  maxChars: number;
  maxItems: number;
  allowSpaces?: boolean;
  allowNumbers?: boolean;
  /** Which sub-step to preview while designing inside Studio ('configure' | 'summary'). */
  editorPreviewStep?: 'configure' | 'summary';
  /** Action triggered when the guest confirms their engraving summary. */
  actionType?: 'submit' | 'next_page';
  targetPageId?: string;
  /** Optional override labels for the 5 fixed preset fonts. */
  fontLabelOverrides?: Record<string, string>;
}

export interface MenuCatalogVariant {
  id: string;
  label: string;
  shortLabel?: string;
  size?: string;
  price: string;
  servings?: string;
  calories?: string;
  soldOut?: boolean;
}

export interface MenuCatalogItem {
  id: string;
  name: string;
  category: string;
  price?: string;
  sizeLabel?: string;
  servings?: string;
  calories?: string;
  meta?: string;
  description?: string;
  ingredients?: string[];
  allergens?: string[];
  careNote?: string;
  variants?: MenuCatalogVariant[];
  imageUrl: string;
  soldOut?: boolean;
}

export interface MenuCatalogProps {
  layoutMode: 'turntable' | 'grid';
  motionPreset: 'spin' | 'tilt';
  gridColumns: 1 | 2 | 3;
  surfaceTint: 'white' | 'stone' | 'fog';
  title?: string;
  subtitle?: string;
  titleTypographyStyle?: 'heading-1' | 'heading-2' | 'heading-3';
  heading?: string;
  showCategories?: boolean;
  showPrice?: boolean;
  showMeta?: boolean;
  showNutrition?: boolean;
  /** Independent toggle for showing calorie counts on menu items & detail modals. */
  showCalories?: boolean;
  /** Independent toggle for showing item ingredients. */
  showIngredients?: boolean;
  /** Independent toggle for showing item allergens. */
  showAllergens?: boolean;
  /** When true, guests can add items & quantities to a pre-order wishlist; when false (default), pure read-only Catalog Only mode. */
  wishlistEnabled?: boolean;
  enableMyPicks?: boolean;
  picksDockLabel?: string;
  soldOutPlacement: 'keep' | 'bottom';
  notifyQueueOnSoldOut?: boolean;
  /** Optional wishlist quantity limits (0 / null = unlimited; overridable live in Campaign Hub). */
  maxTotalPerGuest?: number | null;
  maxPerItem?: number | null;
  isCtaEnabled?: boolean;
  showButton?: boolean;
  showStickyButton?: boolean;
  positionMode?: 'sticky-bottom' | 'in-flow';
  buttonLabel?: string;
  buttonVariant?: 'black' | 'white';
  variant?: 'black' | 'white';
  actionType?: 'submit' | 'link' | 'modal';
  targetPageId?: string;
  categories: string[];
  items: MenuCatalogItem[];
}

export interface UploadedFileItem {
  url: string;
  name: string;
  size: number;
  type: string;
}

export interface FormFieldItem {
  id: string;
  name: string;
  placeholder?: string;
  type?: string;
  countryCode?: string;
  required?: boolean;
  value?: any;
  errorMessage?: string;
  allowedCategories?: Array<'documents' | 'images' | 'spreadsheets' | 'all'>;
  allowedExtensions?: string[];
  allowedTypes?: string[];
  maxSizeMb?: number;
  allowMultiple?: boolean;
  maxFiles?: number;
  fileData?: UploadedFileItem;
  uploadedFiles?: UploadedFileItem[];
}

export interface DocumentUploadProps {
  title: string;
  subtitle?: string;
  required?: boolean;
  allowedCategories?: Array<'documents' | 'images' | 'spreadsheets' | 'all'>;
  allowedExtensions?: string[];
  maxSizeMb?: number;
  allowMultiple?: boolean;
  maxFiles?: number;
  fieldName?: string;
  uploadedFiles?: UploadedFileItem[];
}

export type ChoiceVariant = 'detailed-card' | 'simple-row' | 'horizontal-block' | 'image-grid' | 'disclaimer-checklist' | 'disclaimer-agree';

export type ModalVariant = 'message-alert' | 'message-field' | 'choice-detailed' | 'choice-simple' | 'image-matrix' | 'social-follow-gate';

export type ModalButtonAction = 'submit-close' | 'next_page' | 'link';
export type ModalButtonLayout = 'single' | 'dual';
export type ModalButtonStyle = 'black' | 'white' | 'ghost';

export interface ModalOption {
  id: string;
  label: string;
  sublabel?: string;
  description?: string;
  slotsCapacity?: number | string;
  selected?: boolean;
}

export interface ModalImageSlot {
  id: string;
  url: string;
  label?: string;
  selected?: boolean;
}

export interface ChoiceOption {
  id: string;
  label: string;
  sublabel?: string;
  /** Canonical YYYY-MM-DD when generated from Project Settings Event Dates. */
  dateIso?: string;
  description?: string;
  slotsCapacity?: number | string;
  /** Explicitly disables capacity limit for this option even when a default capacity is set. */
  unlimited?: boolean;
  imageUrl?: string;
  disabled?: boolean;
  /** Optional conditional routing when this choice is selected before tapping a submit CTA. */
  routeAction?: 'default' | 'page' | 'link' | 'modal';
  routeTargetPageId?: string;
  routeUrl?: string;
  routeModalProps?: Record<string, any>;
}

export interface WidgetItem {
  id: string;
  type: WidgetType;
  props: Record<string, any>;
  customStyles?: Record<string, any>;
  isLocked?: boolean;
  isHidden?: boolean;
}

export type PageStatus = 'draft' | 'pending_review' | 'approved' | 'published' | 'archived';

export interface Brand {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo_url?: string;
  primary_color?: string;
}

export type BackNavigationMode = 'allow' | 'block' | 'restart';
export type HeaderLogoMode = 'all' | 'cover_confirmation';

export type EmailTemplateVariantKey =
  | 'pass'
  | 'applicationReceived'
  | 'declined'
  | 'waitlist'
  | 'promoted'
  | 'ready'
  | 'reminder';

export interface EmailTemplateDesign {
  /** Whether this email notification stage is active and sent to guests. */
  enabled?: boolean;
  subject: string;
  heading: string;
  body: string;
  footer?: string;
  bannerUrl?: string;
  includeLiveTrackingButton?: boolean;
  liveTrackingButtonLabel?: string;
}

export interface CampaignEmailDesignConfig {
  activeVariant?: EmailTemplateVariantKey;
  pass: EmailTemplateDesign;
  applicationReceived: EmailTemplateDesign;
  declined: EmailTemplateDesign;
  waitlist: EmailTemplateDesign;
  promoted: EmailTemplateDesign;
  ready: EmailTemplateDesign;
  reminder: EmailTemplateDesign;
}

export type TicketThemeMode = 'light' | 'dark';

export interface TicketDesignConfig {
  /** Strictly two modes matching our Studio theme system. */
  theme: TicketThemeMode;
  title: string;
  badgeLabel: string;
  showHeaderBanner: boolean;
  bannerUrl?: string;
  showBrandLogo: boolean;
  /** 'normal' keeps brand colors; 'black' renders monochrome (black on Light, white on Dark). */
  logoColorMode: 'normal' | 'black';
  logoHeight: number;
  showQr: boolean;
  showGuestName: boolean;
  showGuestType: boolean;
  showAccessId: boolean;
  showVenue: boolean;
  showEmail: boolean;
  showSessions: boolean;
  showQueueNumber: boolean;
  footerNote?: string;
}

export type CampaignGoal =
  | 'auto'
  | 'ticketing'
  | 'invite_only'
  | 'queue'
  | 'fnb_popup'
  | 'raffle'
  | 'form'
  | 'announcement';

export interface PageSettings {
  seoTitle: string;
  seoDescription: string;
  ogImage?: string;
  favicon?: string;
  theme: 'the-707-standard';
  backgroundColor?: string;
  customCss?: string;
  eventConfig?: EventConfig;
  backNavigationMode?: BackNavigationMode;
  bilingualEnabled?: boolean;
  headerLogoMode?: HeaderLogoMode;
  campaignGoal?: CampaignGoal;
  ignoredAuditIssueIds?: string[];
  emailDesign?: CampaignEmailDesignConfig;
  ticketDesign?: TicketDesignConfig;
}

export type EventType = 'single' | 'daily_rolling' | 'multiday';

export interface EventConfig {
  eventType?: EventType;
  eventDate?: string;
  startDate?: string;
  endDate?: string;
  dailyQueueReset?: boolean;
}

export interface ActivationPage {
  id: string;
  /**
   * 'ticket' marks the page that designs the downloadable PDF ticket.
   * 'email' marks the structured guest confirmation email design canvas.
   * Neither is part of the interactive guest funnel; unset means a normal funnel page.
   */
  kind?: 'ticket' | 'email';
  /**
   * 'vip' marks a private VIP-only override page (e.g. Custom VIP Cover or Custom VIP Form)
   * shown only when guests open the campaign via its verified VIP link.
   */
  audience?: 'public' | 'vip';
  /** Role of a VIP override page in the guest funnel. */
  vipRole?: 'cover' | 'form';
  brand_id: string;
  brand_slug: string;
  title: string;
  page_name?: string;
  is_custom_name?: boolean;
  slug: string;
  description?: string;
  status: PageStatus;
  current_version: number;
  widget_tree: WidgetItem[];
  page_settings: PageSettings;
  reviewed_by?: string;
  review_notes?: string;
  published_at?: string;
  created_at: string;
  updated_at: string;
}

export interface GlobalTemplate {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: 'raffle' | 'rsvp' | 'hype_drop' | 'lookbook' | 'pass' | 'custom';
  status?: 'published' | 'draft';
  thumbnail_url?: string;
  widget_tree: WidgetItem[];
  is_global_preset: boolean;
  created_by: string;
  created_at?: string;
  updated_at?: string;
}

export type ProjectCollaboratorRole = 'editor' | 'viewer';
export type ProjectAccessMode = 'invite_only' | 'brand';

export interface ProjectCollaborator {
  userId: string;
  email: string;
  name: string;
  initials?: string;
  avatarUrl?: string;
  role: ProjectCollaboratorRole;
  invitedAt: string;
  invitedBy?: string;
}

export interface CanvasCommentReply {
  id: string;
  authorId: string;
  authorName: string;
  authorEmail: string;
  authorInitials: string;
  authorColor: string;
  body: string;
  mentions?: string[];
  createdAt: string;
}

export interface CanvasCommentThread {
  id: string;
  pageId: string;
  pageIndex: number;
  widgetId?: string | null;
  widgetLabel?: string | null;
  xPct: number;
  yPct: number;
  status: 'open' | 'resolved';
  authorId: string;
  authorName: string;
  authorEmail: string;
  authorInitials: string;
  authorColor: string;
  body: string;
  mentions?: string[];
  replies: CanvasCommentReply[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string | null;
  resolvedBy?: string | null;
}

export interface ProjectItem {
  id: string;
  brand_id?: string;
  brand_slug: string;
  title: string;
  slug: string;
  description?: string;
  status: PageStatus;
  current_version: number;
  widget_tree: WidgetItem[];
  pages?: ActivationPage[];
  page_settings?: PageSettings;
  event_config?: EventConfig;
  owner_id?: string;
  owner_email?: string;
  created_by?: string;
  collaborators?: ProjectCollaborator[];
  access_mode?: ProjectAccessMode;
  comments?: CanvasCommentThread[];
  created_at: string;
  updated_at: string;
  /** Live version number; 0 = never published. Set by the server. */
  live_version?: number;
  /** Draft/update minor revision; starts at 1 for unpublished drafts, resets to 0 on publish. */
  draft_version?: number;
  /** Human-readable build version (`v0.1`, `v1.0`, `v1.1`, `v2.0`). */
  build_version?: string;
  published_at?: string | null;
  published_by?: string;
  /** Set while a submission waits for the superadmin. */
  pending_update_at?: string | null;
  /** The working copy differs from what visitors see. */
  has_unpublished_changes?: boolean;
}

/** One entry in a project's build history. */
export interface ProjectHistoryEntry {
  id: string;
  page_id: string;
  revision: number;
  kind: 'submitted' | 'published' | 'declined' | 'discarded' | 'restored' | 'unpublished';
  live_version?: number | null;
  build_version?: string | null;
  note?: string;
  created_by?: string;
  created_at: string;
}

export type ViewportMode = 'iphone-16-pro' | 'iphone-17-pro' | 'android-standard' | 'responsive';

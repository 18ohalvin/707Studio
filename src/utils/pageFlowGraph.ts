import type { ActivationPage, WidgetItem } from '../types/editor.ts';
import {
  findRoutingChoiceWidget,
  normalizeCtaAction,
  normalizeExternalUrl,
  resolveTargetPageIndex
} from '../components/editor/ctaActions.ts';

export type FlowPortSourceKind = 'primary' | 'secondary' | 'choice' | 'auto-cta' | 'ticket' | 'email';

export type FlowDestinationKind = 'page' | 'link' | 'modal' | 'download-pass' | 'end';

export interface FlowPort {
  id: string;
  sourcePageId: string;
  sourcePageIndex: number;
  sourceKind: FlowPortSourceKind;
  widgetId?: string;
  optionId?: string;
  label: string;
  /** Semantic tone for subtle badge/rope differentiation */
  tone: 'primary' | 'secondary' | 'choice' | 'ticket' | 'email';
  destinationKind: FlowDestinationKind;
  targetPageId?: string;
  targetPageIndex?: number;
  /** True when explicitly pinned to a target page ID (vs implicit "next page"). */
  isExplicitTarget: boolean;
  /** True if target is at an earlier or same column (back-link / loop). */
  isBackEdge?: boolean;
  url?: string;
  modalTitle?: string;
  /** Anchor offset along right edge of the source card (0..1 fraction of card height). */
  anchorRatio: number;
  /** Optional synthetic terminal node id when destination is link / modal / download-pass. */
  terminalNodeId?: string;
}

export type PageRoleBadge = 'entry' | 'form' | 'choice' | 'epass' | 'queue' | 'ticket' | 'email' | 'blank';

export interface FlowPageNode {
  pageId: string;
  pageIndex: number;
  page: ActivationPage;
  isTicket: boolean;
  isEmail: boolean;
  isEntry: boolean;
  isOrphan: boolean;
  role: PageRoleBadge;
  col: number;
  row: number;
  x: number;
  y: number;
  width: number;
  height: number;
  ports: FlowPort[];
}

export interface FlowTerminalNode {
  id: string;
  kind: 'link' | 'modal' | 'download-pass';
  sourcePageId: string;
  sourcePortId: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FlowEdge {
  id: string;
  port: FlowPort;
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  targetPageId?: string;
  terminalNodeId?: string;
  isDashed: boolean;
  isBackEdge: boolean;
}

export interface PageFlowLayout {
  nodes: FlowPageNode[];
  terminals: FlowTerminalNode[];
  edges: FlowEdge[];
  orphanNodes: FlowPageNode[];
  width: number;
  height: number;
  orphanSectionX: number | null;
  orphanSectionY: number | null;
  branchCount: number;
  orphanCount: number;
  funnelPageCount: number;
}

export const FLOW_CARD_W = 168;
export const FLOW_CARD_H = 364; // Exact 393:852 iPhone 16 Pro canvas aspect ratio so sticky-bottom buttons never clip
export const FLOW_COL_GAP = 176;
export const FLOW_ROW_GAP = 64;
export const FLOW_TERMINAL_W = 168;
export const FLOW_TERMINAL_H = 56;
export const FLOW_PAD_X = 64;
export const FLOW_PAD_Y = 56;

function cleanLabel(raw: string | undefined | null, fallback: string): string {
  const txt = String(raw || '').trim();
  if (!txt) return fallback;
  return txt.length > 22 ? `${txt.slice(0, 21)}…` : txt;
}

function hostFromUrl(url: string): string {
  try {
    const u = new URL(url);
    return u.host.replace(/^www\./, '');
  } catch {
    return url.replace(/^https?:\/\//i, '').slice(0, 24) || 'External link';
  }
}

export function detectPageRole(page: ActivationPage, isEntry: boolean): PageRoleBadge {
  if (page.kind === 'ticket') return 'ticket';
  if (page.kind === 'email') return 'email';
  const widgets = page.widget_tree || [];
  if (widgets.some(w => w.type === 'LiveQueuePass')) return 'queue';
  if (widgets.some(w => w.type === 'GuestEPass')) return 'epass';
  if (widgets.some(w => w.type === 'RegistrationForm' || w.type === 'RaffleForm' || w.type === 'RsvpForm')) {
    return 'form';
  }
  if (widgets.some(w => w.type === 'MultipleChoice')) return 'choice';
  if (isEntry) return 'entry';
  if (widgets.length === 0) return 'blank';
  return 'entry';
}

function findPrimaryCtaWidgets(page: ActivationPage): WidgetItem[] {
  const widgets = page.widget_tree || [];
  const verificationCtas = widgets.filter(w => w.type === 'AccessVerification' && !w.isHidden);
  if (verificationCtas.length > 0) return verificationCtas;

  const menuCtas = widgets.filter(
    w => w.type === 'MenuCatalog' && !w.isHidden && w.props?.isCtaEnabled !== false && w.props?.showButton !== false && w.props?.showStickyButton !== false
  );
  if (menuCtas.length > 0) return menuCtas;

  const engravingCtas = widgets.filter(w => w.type === 'EngravingOrder' && !w.isHidden);
  if (engravingCtas.length > 0) return engravingCtas;

  const rulesBriefingCtas = widgets.filter(w => w.type === 'RulesBriefing' && !w.isHidden);
  if (rulesBriefingCtas.length > 0) return rulesBriefingCtas;

  const hasFormOnPage = widgets.some(
    w => !w.isHidden && (w.type === 'RegistrationForm' || w.type === 'RaffleForm' || w.type === 'RsvpForm')
  );
  if (!hasFormOnPage) {
    const timeSlotCtas = widgets.filter(w => w.type === 'TimeSlotPicker' && !w.isHidden);
    if (timeSlotCtas.length > 0) return timeSlotCtas;
  }

  const actionButtons = widgets.filter(w => w.type === 'ActionButton' && !w.isHidden);
  if (actionButtons.length > 0) return actionButtons;

  const heroCtas = widgets.filter(
    w => w.type === 'HeroDrop' && !w.isHidden && (w.props?.isCtaEnabled || w.props?.showButton)
  );
  if (heroCtas.length > 0) return heroCtas;

  return [];
}

/**
 * Extracts all outgoing flow ports from a single page in deterministic top-to-bottom order.
 * Dual buttons always put Primary (e.g. YES) on top and Secondary (e.g. NO) on bottom.
 */
export function extractPagePorts(
  pages: ReadonlyArray<ActivationPage>,
  pageIndex: number
): FlowPort[] {
  const page = pages[pageIndex];
  if (!page || page.kind === 'ticket' || page.kind === 'email') return [];

  const ports: FlowPort[] = [];
  const isPassPage = (page.widget_tree || []).some(
    w => w.type === 'GuestEPass' || w.type === 'LiveQueuePass'
  );

  // 1. Choice routing overrides (e.g., option A → Page 2, option B → Modal / Page 3)
  const routingChoice = findRoutingChoiceWidget(page.widget_tree);
  if (routingChoice) {
    const options = Array.isArray(routingChoice.props?.options) ? routingChoice.props.options : [];
    for (const opt of options) {
      if (!opt) continue;
      if (opt.routeAction === 'page' || opt.routeAction === 'link' || opt.routeAction === 'modal') {
        const label = cleanLabel(opt.label, 'Option');
        if (opt.routeAction === 'page') {
          const targetIdx = resolveTargetPageIndex(pages, pageIndex, opt.routeTargetPageId);
          const targetPage = targetIdx >= 0 ? pages[targetIdx] : undefined;
          ports.push({
            id: `${page.id}::choice::${routingChoice.id}::${opt.id}`,
            sourcePageId: page.id,
            sourcePageIndex: pageIndex,
            sourceKind: 'choice',
            widgetId: routingChoice.id,
            optionId: opt.id,
            label,
            tone: 'choice',
            destinationKind: targetPage ? 'page' : 'end',
            targetPageId: targetPage?.id,
            targetPageIndex: targetIdx >= 0 ? targetIdx : undefined,
            isExplicitTarget: Boolean(opt.routeTargetPageId),
            anchorRatio: 0.5
          });
        } else if (opt.routeAction === 'link') {
          const url = normalizeExternalUrl(opt.routeUrl);
          ports.push({
            id: `${page.id}::choice::${routingChoice.id}::${opt.id}`,
            sourcePageId: page.id,
            sourcePageIndex: pageIndex,
            sourceKind: 'choice',
            widgetId: routingChoice.id,
            optionId: opt.id,
            label,
            tone: 'choice',
            destinationKind: 'link',
            isExplicitTarget: true,
            url: url || 'External URL',
            anchorRatio: 0.5
          });
        } else if (opt.routeAction === 'modal') {
          const modalTargets = extractModalPageTargets(pages, pageIndex, opt.routeModalProps);
          const modalTitle = cleanLabel(opt.routeModalProps?.title, 'Pop-up Modal');
          if (modalTargets.length > 0) {
            modalTargets.forEach((mt, mIdx) => {
              ports.push({
                id: mIdx === 0
                  ? `${page.id}::choice::${routingChoice.id}::${opt.id}`
                  : `${page.id}::choice::${routingChoice.id}::${opt.id}::modal-${mt.slot}`,
                sourcePageId: page.id,
                sourcePageIndex: pageIndex,
                sourceKind: 'choice',
                widgetId: routingChoice.id,
                optionId: opt.id,
                label: mIdx === 0 ? label : (mt.buttonLabel || label),
                tone: 'choice',
                destinationKind: 'page',
                targetPageId: mt.targetPage.id,
                targetPageIndex: mt.targetIdx,
                isExplicitTarget: true,
                modalTitle,
                anchorRatio: 0.5
              });
            });
          } else {
            ports.push({
              id: `${page.id}::choice::${routingChoice.id}::${opt.id}`,
              sourcePageId: page.id,
              sourcePageIndex: pageIndex,
              sourceKind: 'choice',
              widgetId: routingChoice.id,
              optionId: opt.id,
              label,
              tone: 'choice',
              destinationKind: 'modal',
              isExplicitTarget: true,
              modalTitle,
              anchorRatio: 0.5
            });
          }
        }
      }
    }
  }

  // 2. CTA Widgets (Single or Dual ActionButton / HeroDrop / AccessVerification / MenuCatalog)
  const campaignHasQueue = pages.some(
    p => p.kind !== 'ticket' && p.kind !== 'email' && (p.widget_tree || []).some(
      item => !item.isHidden && (item.type === 'LiveQueuePass' || (item.type === 'GuestEPass' && item.props?.passMode === 'queue'))
    )
  );
  const ctaWidgets = findPrimaryCtaWidgets(page);
  for (const w of ctaWidgets) {
    const isHero = w.type === 'HeroDrop';
    const isVerification = w.type === 'AccessVerification';
    const isMenuCatalog = w.type === 'MenuCatalog';
    const isEngraving = w.type === 'EngravingOrder';
    const isRulesBriefing = w.type === 'RulesBriefing';
    const isTimeSlot = w.type === 'TimeSlotPicker';
    const isDual = !isVerification && !isMenuCatalog && !isEngraving && !isRulesBriefing && !isTimeSlot && w.props?.layoutMode === 'dual';

    // Primary button (Top branch when dual)
    const rawMenuLabel = isMenuCatalog
      ? String(w.props?.buttonLabel ?? w.props?.label ?? w.props?.buttonText ?? w.props?.ctaLabel ?? '').trim()
      : '';
    const effectiveMenuLabel =
      isMenuCatalog && (!rawMenuLabel || rawMenuLabel.toUpperCase() === 'CONTINUE') && campaignHasQueue
        ? 'JOIN QUEUE'
        : rawMenuLabel;
    const primaryLabel = cleanLabel(
      isVerification
        ? (w.props?.buttonLabel ?? w.props?.label ?? w.props?.buttonText ?? w.props?.ctaLabel)
        : isMenuCatalog
          ? effectiveMenuLabel
          : isEngraving
            ? (w.props?.confirmLabel ?? 'CONFIRM')
            : isRulesBriefing
              ? (w.props?.agreeSlideLabel ?? 'SLIDE TO AGREE')
              : isTimeSlot
                ? 'CONFIRM & CONTINUE'
                : isHero
                  ? (w.props?.buttonText ?? w.props?.ctaLabel ?? w.props?.label)
                  : (w.props?.label ?? w.props?.buttonText ?? w.props?.ctaLabel),
      isVerification
        ? 'VERIFY & CONTINUE'
        : isMenuCatalog
          ? (campaignHasQueue ? 'JOIN QUEUE' : 'CONTINUE')
          : isEngraving
            ? 'CONFIRM'
            : isRulesBriefing
              ? 'SLIDE TO AGREE'
              : isTimeSlot
                ? 'CONFIRM & CONTINUE'
                : (isDual ? 'YES' : 'CONTINUE')
    );
    const primaryAction = (isVerification || isMenuCatalog || isRulesBriefing || isTimeSlot)
      ? 'submit'
      : (normalizeCtaAction(w.props?.actionType ?? w.props?.ctaActionType) || 'submit');
    let primaryTargetRaw = String(w.props?.targetPageId || w.props?.ctaTargetPageId || '').trim();
    if (isMenuCatalog && !primaryTargetRaw) {
      const regPage = pages.find(
        p => p.id !== page.id && p.kind !== 'ticket' && p.kind !== 'email' && (p.widget_tree || []).some(
          item => !item.isHidden && (item.type === 'RegistrationForm' || item.type === 'RaffleForm' || item.type === 'RsvpForm' || item.type === 'AccessVerification')
        )
      );
      if (regPage) {
        primaryTargetRaw = regPage.id;
      }
    }

    ports.push(
      ...buildCtaPorts({
        pages,
        page,
        pageIndex,
        widget: w,
        sourceKind: 'primary',
        label: primaryLabel,
        tone: 'primary',
        action: primaryAction,
        targetPageIdRaw: primaryTargetRaw,
        urlRaw: w.props?.url || w.props?.ctaUrl,
        modalProps: w.props?.modalProps
      })
    );

    // Secondary button (Bottom branch when dual)
    if (isDual) {
      const secondaryLabel = cleanLabel(w.props?.secondaryLabel, 'NO');
      const secondaryAction = normalizeCtaAction(w.props?.secondaryActionType) || 'modal';
      const secondaryTargetRaw = String(w.props?.secondaryTargetPageId || '').trim();

      ports.push(
        ...buildCtaPorts({
          pages,
          page,
          pageIndex,
          widget: w,
          sourceKind: 'secondary',
          label: secondaryLabel,
          tone: 'secondary',
          action: secondaryAction,
          targetPageIdRaw: secondaryTargetRaw,
          urlRaw: w.props?.secondaryUrl,
          modalProps: w.props?.secondaryModalProps
        })
      );
    }
  }

  // 3. Fallback draggable port for pages without any local CTA (excluding E-Pass terminal pages).
  // Does NOT synthesize a fake outgoing route so unlinked pages are honestly flagged until wired.
  if (ports.length === 0 && !isPassPage) {
    ports.push({
      id: `${page.id}::auto-cta`,
      sourcePageId: page.id,
      sourcePageIndex: pageIndex,
      sourceKind: 'auto-cta',
      label: 'Connect',
      tone: 'primary',
      destinationKind: 'end',
      isExplicitTarget: false,
      anchorRatio: 0.5
    });
  }

  // 4. Ticket design link: attach PDF Ticket to ONE canonical pass page
  // (preferring the last GuestEPass page, else last LiveQueuePass) so Ticket (PDF) is never double-wired or looped back.
  if (isPassPage) {
    const ticketIdx = pages.findIndex(p => p.kind === 'ticket');
    if (ticketIdx >= 0) {
      let canonicalPassPageId: string | null = null;
      for (let i = pages.length - 1; i >= 0; i--) {
        const p = pages[i];
        if (p.kind !== 'ticket' && p.kind !== 'email' && (p.widget_tree || []).some(w => !w.isHidden && w.type === 'GuestEPass')) {
          canonicalPassPageId = p.id;
          break;
        }
      }
      if (!canonicalPassPageId) {
        for (let i = pages.length - 1; i >= 0; i--) {
          const p = pages[i];
          if (p.kind !== 'ticket' && p.kind !== 'email' && (p.widget_tree || []).some(w => !w.isHidden && w.type === 'LiveQueuePass')) {
            canonicalPassPageId = p.id;
            break;
          }
        }
      }
      if (canonicalPassPageId === page.id) {
        ports.push({
          id: `${page.id}::ticket::${pages[ticketIdx].id}`,
          sourcePageId: page.id,
          sourcePageIndex: pageIndex,
          sourceKind: 'ticket',
          label: 'PDF Ticket',
          tone: 'ticket',
          destinationKind: 'page',
          targetPageId: pages[ticketIdx].id,
          targetPageIndex: ticketIdx,
          isExplicitTarget: true,
          anchorRatio: 0.72
        });
      }
    }
  }

  // 5. Guest Email companion link: branch off the canonical pass page (or last Form / last funnel page if no Pass page)
  const emailIdx = pages.findIndex(p => p.kind === 'email');
  if (emailIdx >= 0) {
    let canonicalEmailParentId: string | null = null;
    for (let i = pages.length - 1; i >= 0; i--) {
      const p = pages[i];
      if (p.kind !== 'ticket' && p.kind !== 'email' && (p.widget_tree || []).some(w => !w.isHidden && (w.type === 'GuestEPass' || w.type === 'LiveQueuePass'))) {
        canonicalEmailParentId = p.id;
        break;
      }
    }
    if (!canonicalEmailParentId) {
      for (let i = pages.length - 1; i >= 0; i--) {
        const p = pages[i];
        if (p.kind !== 'ticket' && p.kind !== 'email' && (p.widget_tree || []).some(w => !w.isHidden && (w.type === 'RegistrationForm' || w.type === 'RaffleForm' || w.type === 'RsvpForm'))) {
          canonicalEmailParentId = p.id;
          break;
        }
      }
    }
    if (!canonicalEmailParentId) {
      for (let i = pages.length - 1; i >= 0; i--) {
        const p = pages[i];
        if (p.kind !== 'ticket' && p.kind !== 'email') {
          canonicalEmailParentId = p.id;
          break;
        }
      }
    }
    if (canonicalEmailParentId === page.id) {
      ports.push({
        id: `${page.id}::email::${pages[emailIdx].id}`,
        sourcePageId: page.id,
        sourcePageIndex: pageIndex,
        sourceKind: 'email',
        label: 'Guest Email',
        tone: 'email',
        destinationKind: 'page',
        targetPageId: pages[emailIdx].id,
        targetPageIndex: emailIdx,
        isExplicitTarget: true,
        anchorRatio: ports.some(pt => pt.sourceKind === 'ticket') ? 0.86 : 0.76
      });
    }
  }

  // Align anchorRatios for clean Metro / Bus Route rails:
  // Primary (index 0) leaves at exact vertical center (0.50) so Page 1 → Page 2 is a razor-straight horizontal rail!
  // Secondary branches peel off cleanly below at 0.72 / 0.84.
  const nonTicketPorts = ports.filter(p => p.sourceKind !== 'ticket' && p.sourceKind !== 'email');
  if (nonTicketPorts.length === 1) {
    nonTicketPorts[0].anchorRatio = 0.5;
  } else if (nonTicketPorts.length === 2) {
    nonTicketPorts[0].anchorRatio = 0.5;
    nonTicketPorts[1].anchorRatio = 0.74;
  } else if (nonTicketPorts.length > 2) {
    nonTicketPorts[0].anchorRatio = 0.5;
    const minR = 0.64;
    const maxR = 0.84;
    const step = (maxR - minR) / Math.max(1, nonTicketPorts.length - 2);
    for (let i = 1; i < nonTicketPorts.length; i++) {
      nonTicketPorts[i].anchorRatio = minR + step * (i - 1);
    }
  }

  return ports;
}

interface ModalPageTarget {
  slot: 'primary' | 'secondary';
  targetPage: ActivationPage;
  targetIdx: number;
  isExplicit: boolean;
  buttonLabel: string;
}

function isModalNextPageAction(action: any): boolean {
  const norm = String(action || '').trim().toLowerCase();
  return norm === 'next_page' || norm === 'next-page' || norm === 'submit-next' || norm === 'page';
}

function extractModalPageTargets(
  pages: ReadonlyArray<ActivationPage>,
  pageIndex: number,
  modalProps?: Record<string, any> | null
): ModalPageTarget[] {
  if (!modalProps || typeof modalProps !== 'object') return [];
  const out: ModalPageTarget[] = [];

  if (isModalNextPageAction(modalProps.buttonAction)) {
    const rawTarget = String(modalProps.buttonTargetPageId || '').trim();
    const targetIdx = resolveTargetPageIndex(pages, pageIndex, rawTarget);
    if (targetIdx >= 0 && pages[targetIdx]) {
      out.push({
        slot: 'primary',
        targetPage: pages[targetIdx],
        targetIdx,
        isExplicit: Boolean(rawTarget && rawTarget !== 'next'),
        buttonLabel: cleanLabel(modalProps.buttonText, '')
      });
    }
  }

  const isDualModal =
    modalProps.buttonLayout === 'dual' ||
    Boolean(modalProps.secondaryButtonAction && modalProps.secondaryButtonText);
  if (isDualModal && isModalNextPageAction(modalProps.secondaryButtonAction)) {
    const rawTarget = String(modalProps.secondaryButtonTargetPageId || '').trim();
    const targetIdx = resolveTargetPageIndex(pages, pageIndex, rawTarget);
    if (targetIdx >= 0 && pages[targetIdx]) {
      out.push({
        slot: 'secondary',
        targetPage: pages[targetIdx],
        targetIdx,
        isExplicit: Boolean(rawTarget && rawTarget !== 'next'),
        buttonLabel: cleanLabel(modalProps.secondaryButtonText, '')
      });
    }
  }

  return out;
}

function buildCtaPorts(args: {
  pages: ReadonlyArray<ActivationPage>;
  page: ActivationPage;
  pageIndex: number;
  widget: WidgetItem;
  sourceKind: 'primary' | 'secondary';
  label: string;
  tone: 'primary' | 'secondary';
  action: string;
  targetPageIdRaw: string;
  urlRaw?: string;
  modalProps?: Record<string, any>;
}): FlowPort[] {
  const { pages, page, pageIndex, widget, sourceKind, label, tone, action, targetPageIdRaw, urlRaw, modalProps } = args;
  const id = `${page.id}::${sourceKind}::${widget.id}`;

  if (action === 'link') {
    const url = normalizeExternalUrl(urlRaw);
    return [{
      id,
      sourcePageId: page.id,
      sourcePageIndex: pageIndex,
      sourceKind,
      widgetId: widget.id,
      label,
      tone,
      destinationKind: 'link',
      isExplicitTarget: true,
      url: url || 'External URL',
      anchorRatio: 0.5
    }];
  }

  if (action === 'modal') {
    const modalTitle = cleanLabel(modalProps?.title, 'Pop-up Modal');
    const modalTargets = extractModalPageTargets(pages, pageIndex, modalProps);
    if (modalTargets.length > 0) {
      return modalTargets.map((mt, mIdx) => ({
        id: mIdx === 0 ? id : `${id}::modal-${mt.slot}`,
        sourcePageId: page.id,
        sourcePageIndex: pageIndex,
        sourceKind,
        widgetId: widget.id,
        label: mIdx === 0 ? label : (mt.buttonLabel || label),
        tone: mIdx === 0 ? tone : 'secondary',
        destinationKind: 'page',
        targetPageId: mt.targetPage.id,
        targetPageIndex: mt.targetIdx,
        isExplicitTarget: true,
        modalTitle,
        anchorRatio: 0.5
      }));
    }
    return [{
      id,
      sourcePageId: page.id,
      sourcePageIndex: pageIndex,
      sourceKind,
      widgetId: widget.id,
      label,
      tone,
      destinationKind: 'modal',
      isExplicitTarget: true,
      modalTitle,
      anchorRatio: 0.5
    }];
  }

  if (action === 'download-pass') {
    return [{
      id,
      sourcePageId: page.id,
      sourcePageIndex: pageIndex,
      sourceKind,
      widgetId: widget.id,
      label,
      tone,
      destinationKind: 'download-pass',
      isExplicitTarget: true,
      anchorRatio: 0.5
    }];
  }

  // Default: 'submit' -> resolve next or explicit page
  const isExplicit = Boolean(targetPageIdRaw && targetPageIdRaw !== 'next');
  const targetIdx = resolveTargetPageIndex(pages, pageIndex, targetPageIdRaw);
  const targetPage = targetIdx >= 0 ? pages[targetIdx] : undefined;

  return [{
    id,
    sourcePageId: page.id,
    sourcePageIndex: pageIndex,
    sourceKind,
    widgetId: widget.id,
    label,
    tone,
    destinationKind: targetPage ? 'page' : 'end',
    targetPageId: targetPage?.id,
    targetPageIndex: targetIdx >= 0 ? targetIdx : undefined,
    isExplicitTarget: isExplicit,
    anchorRatio: 0.5
  }];
}

/**
 * Computes a clean, auto-splitting left-to-right Figma prototype flow tree:
 * - Page 1 (Entry) starts at col 0.
 * - Multi-branch pages (e.g. Dual YES / NO or Choice branches) split cleanly into top & bottom lanes.
 * - Non-page actions (Modal, External URL, Download E-Pass) render as compact terminal chips on their own branch lane.
 * - Unreachable pages sit in a neat "Unlinked Pages" tray below the main flow so broken routes are immediately visible.
 */
export function buildPageFlowLayout(pages: ReadonlyArray<ActivationPage>): PageFlowLayout {
  if (!pages.length) {
    return {
      nodes: [],
      terminals: [],
      edges: [],
      orphanNodes: [],
      width: 480,
      height: 400,
      orphanSectionX: null,
      orphanSectionY: null,
      branchCount: 0,
      orphanCount: 0,
      funnelPageCount: 0
    };
  }

  const entryIndex = pages.findIndex(p => p.kind !== 'ticket' && p.kind !== 'email');
  const funnelPages = pages.filter(p => p.kind !== 'ticket' && p.kind !== 'email');

  // Extract ports for every page
  const portsByPageId = new Map<string, FlowPort[]>();
  pages.forEach((p, idx) => {
    portsByPageId.set(p.id, extractPagePorts(pages, idx));
  });

  // Build reachable tree structure (cycle-safe DFS/BFS)
  const visited = new Set<string>();
  const colByPageId = new Map<string, number>();
  const childrenByPageId = new Map<string, string[]>();
  const terminalsByPageId = new Map<string, FlowTerminalNode[]>();
  const pageIndexById = new Map<string, number>();
  pages.forEach((p, idx) => pageIndexById.set(p.id, idx));

  const rootPage = entryIndex >= 0 ? pages[entryIndex] : pages[0];

  // BFS for shortest-path reachability & tree parent assignment (preserving port order: YES top, NO bottom)
  const queue: Array<{ pageId: string; col: number }> = [];
  if (rootPage) {
    visited.add(rootPage.id);
    colByPageId.set(rootPage.id, 0);
    queue.push({ pageId: rootPage.id, col: 0 });
  }

  while (queue.length > 0) {
    const { pageId, col } = queue.shift()!;
    const ports = portsByPageId.get(pageId) || [];
    const childIds: string[] = [];
    const termList: FlowTerminalNode[] = [];

    for (const port of ports) {
      if (port.destinationKind === 'page' && port.targetPageId) {
        if (!visited.has(port.targetPageId)) {
          visited.add(port.targetPageId);
          colByPageId.set(port.targetPageId, col + 1);
          childIds.push(port.targetPageId);
          queue.push({ pageId: port.targetPageId, col: col + 1 });
        }
      } else if (
        port.destinationKind === 'link' ||
        port.destinationKind === 'modal' ||
        port.destinationKind === 'download-pass'
      ) {
        const termId = `term::${port.id}`;
        port.terminalNodeId = termId;
        const term: FlowTerminalNode = {
          id: termId,
          kind: port.destinationKind,
          sourcePageId: pageId,
          sourcePortId: port.id,
          label:
            port.destinationKind === 'link'
              ? 'External URL'
              : port.destinationKind === 'modal'
                ? (port.modalTitle || 'Pop-up Modal')
                : 'Download E-Pass',
          sublabel:
            port.destinationKind === 'link'
              ? hostFromUrl(port.url || '')
              : port.destinationKind === 'modal'
                ? 'Overlay dialog'
                : 'PDF pass file',
          x: 0,
          y: 0,
          width: FLOW_TERMINAL_W,
          height: FLOW_TERMINAL_H
        };
        termList.push(term);
      }
    }

    childrenByPageId.set(pageId, childIds);
    terminalsByPageId.set(pageId, termList);
  }

  // Refine column for converged nodes (when a node has incoming forward edges from deeper columns)
  for (let pass = 0; pass < pages.length; pass++) {
    let changed = false;
    for (const p of pages) {
      if (!visited.has(p.id)) continue;
      const srcCol = colByPageId.get(p.id) ?? 0;
      const ports = portsByPageId.get(p.id) || [];
      for (const port of ports) {
        if (port.destinationKind !== 'page' || !port.targetPageId) continue;
        if (!visited.has(port.targetPageId)) continue;
        // Only push forward if target is NOT an ancestor (prevent cycle push)
        const dstCol = colByPageId.get(port.targetPageId) ?? 0;
        const isDirectChild = (childrenByPageId.get(p.id) || []).includes(port.targetPageId);
        if (isDirectChild && dstCol <= srcCol) {
          colByPageId.set(port.targetPageId, srcCol + 1);
          changed = true;
        }
      }
    }
    if (!changed) break;
  }

  // Top-aligned Metro / Bus Route vertical lane assignment:
  // Primary branch (index 0, e.g. YES / CONTINUE) stays on the EXACT same horizontal rail
  // as its parent so the main story reads left-to-right like a clean transit line.
  // Secondary branches (index 1+, e.g. NO / choice splits) peel off cleanly downward below.
  type LayoutItem =
    | { kind: 'page'; id: string; height: number }
    | { kind: 'terminal'; term: FlowTerminalNode; height: number };

  const yTopByPageId = new Map<string, number>();
  const yCenterByTermId = new Map<string, number>();
  const colByTermId = new Map<string, number>();

  function getOrderedChildren(pageId: string): LayoutItem[] {
    const ports = portsByPageId.get(pageId) || [];
    const ownedPages = new Set(childrenByPageId.get(pageId) || []);
    const terms = terminalsByPageId.get(pageId) || [];
    const termByPortId = new Map(terms.map(t => [t.sourcePortId, t]));
    const items: LayoutItem[] = [];
    const seenPages = new Set<string>();

    for (const port of ports) {
      if (port.destinationKind === 'page' && port.targetPageId && ownedPages.has(port.targetPageId) && !seenPages.has(port.targetPageId)) {
        seenPages.add(port.targetPageId);
        items.push({ kind: 'page', id: port.targetPageId, height: FLOW_CARD_H });
      } else if (termByPortId.has(port.id)) {
        const term = termByPortId.get(port.id)!;
        items.push({ kind: 'terminal', term, height: FLOW_TERMINAL_H });
      }
    }
    return items;
  }

  const subtreeSpanCache = new Map<string, number>();

  function computeSubtreeHeight(pageId: string): number {
    if (subtreeSpanCache.has(pageId)) return subtreeSpanCache.get(pageId)!;
    const items = getOrderedChildren(pageId);
    if (items.length === 0) {
      subtreeSpanCache.set(pageId, FLOW_CARD_H);
      return FLOW_CARD_H;
    }
    let total = 0;
    items.forEach((item, idx) => {
      if (idx > 0) total += FLOW_ROW_GAP;
      if (item.kind === 'page') {
        total += computeSubtreeHeight(item.id);
      } else {
        // First child aligns horizontally with parent card's rail; subsequent terminals sit compactly below
        total += idx === 0 ? FLOW_CARD_H : Math.max(item.height + 16, 76);
      }
    });
    const span = Math.max(FLOW_CARD_H, total);
    subtreeSpanCache.set(pageId, span);
    return span;
  }

  function assignVerticalPositions(pageId: string, topY: number) {
    yTopByPageId.set(pageId, topY);
    const items = getOrderedChildren(pageId);
    const parentCol = colByPageId.get(pageId) ?? 0;
    if (items.length === 0) return;

    let cursorY = topY;
    items.forEach((item, idx) => {
      if (item.kind === 'page') {
        const childSpan = computeSubtreeHeight(item.id);
        assignVerticalPositions(item.id, cursorY);
        cursorY += childSpan + FLOW_ROW_GAP;
      } else if (idx === 0) {
        // Primary terminal stays aligned with the main horizontal rail center
        yCenterByTermId.set(item.term.id, topY + FLOW_CARD_H * 0.5);
        colByTermId.set(item.term.id, parentCol + 1);
        cursorY += FLOW_CARD_H + FLOW_ROW_GAP;
      } else {
        const slotH = Math.max(item.height + 16, 76);
        yCenterByTermId.set(item.term.id, cursorY + slotH / 2);
        colByTermId.set(item.term.id, parentCol + 1);
        cursorY += slotH + FLOW_ROW_GAP;
      }
    });
  }

  if (rootPage) {
    assignVerticalPositions(rootPage.id, FLOW_PAD_Y);
  }

  // Build reachable page nodes
  const nodes: FlowPageNode[] = [];
  const terminals: FlowTerminalNode[] = [];
  const nodeByPageId = new Map<string, FlowPageNode>();

  let maxRight = FLOW_PAD_X + FLOW_CARD_W;
  let maxBottom = FLOW_PAD_Y + FLOW_CARD_H;

  pages.forEach((p, idx) => {
    if (!visited.has(p.id)) return;
    const col = colByPageId.get(p.id) ?? 0;
    const x = FLOW_PAD_X + col * (FLOW_CARD_W + FLOW_COL_GAP);
    const y = Math.round(yTopByPageId.get(p.id) ?? FLOW_PAD_Y);
    const isEntry = idx === entryIndex;

    const node: FlowPageNode = {
      pageId: p.id,
      pageIndex: idx,
      page: p,
      isTicket: p.kind === 'ticket',
      isEmail: p.kind === 'email',
      isEntry,
      isOrphan: false,
      role: detectPageRole(p, isEntry),
      col,
      row: 0,
      x,
      y,
      width: FLOW_CARD_W,
      height: FLOW_CARD_H,
      ports: portsByPageId.get(p.id) || []
    };
    nodes.push(node);
    nodeByPageId.set(p.id, node);

    maxRight = Math.max(maxRight, x + FLOW_CARD_W);
    maxBottom = Math.max(maxBottom, y + FLOW_CARD_H);

    const termList = terminalsByPageId.get(p.id) || [];
    for (const term of termList) {
      const tCol = colByTermId.get(term.id) ?? col + 1;
      const tCenterY = yCenterByTermId.get(term.id) ?? (y + FLOW_CARD_H * 0.5);
      term.x = FLOW_PAD_X + tCol * (FLOW_CARD_W + FLOW_COL_GAP);
      term.y = Math.round(tCenterY - FLOW_TERMINAL_H / 2);
      terminals.push(term);
      maxRight = Math.max(maxRight, term.x + FLOW_TERMINAL_W);
      maxBottom = Math.max(maxBottom, term.y + FLOW_TERMINAL_H);
    }
  });

  // Place unreachable / orphan pages horizontally to the RIGHT of the main flow
  // (separated by a clean vertical dashed lane) so widescreen monitors stay big, readable & horizontal!
  const orphanNodes: FlowPageNode[] = [];
  let orphanSectionX: number | null = null;
  const orphanSectionY: number | null = null;
  const unvisitedPages = pages
    .map((p, idx) => ({ page: p, idx }))
    .filter(({ page }) => !visited.has(page.id));

  if (unvisitedPages.length > 0) {
    orphanSectionX = maxRight + 56;
    const orphanStartX = orphanSectionX + 56;
    const orphanCardY = FLOW_PAD_Y;
    unvisitedPages.forEach(({ page, idx }, oIdx) => {
      const x = orphanStartX + oIdx * (FLOW_CARD_W + 44);
      const y = orphanCardY;
      const node: FlowPageNode = {
        pageId: page.id,
        pageIndex: idx,
        page,
        isTicket: page.kind === 'ticket',
        isEmail: page.kind === 'email',
        isEntry: false,
        isOrphan: page.kind !== 'ticket' && page.kind !== 'email' && page.audience !== 'vip',
        role: detectPageRole(page, false),
        col: oIdx,
        row: 1,
        x,
        y,
        width: FLOW_CARD_W,
        height: FLOW_CARD_H,
        ports: portsByPageId.get(page.id) || []
      };
      orphanNodes.push(node);
      nodes.push(node);
      nodeByPageId.set(page.id, node);
      maxRight = Math.max(maxRight, x + FLOW_CARD_W);
      maxBottom = Math.max(maxBottom, y + FLOW_CARD_H);
    });
  }

  // Build visual rope edges
  const edges: FlowEdge[] = [];
  const terminalById = new Map(terminals.map(t => [t.id, t]));
  let branchCount = 0;

  for (const node of nodes) {
    const activeRoutes = node.ports.filter(
      p => p.sourceKind !== 'ticket' && p.destinationKind !== 'end'
    );
    if (activeRoutes.length >= 2) {
      branchCount += 1;
    }

    for (const port of node.ports) {
      const sourceX = node.x + node.width;
      const sourceY = Math.round(node.y + node.height * port.anchorRatio);

      if (port.destinationKind === 'page' && port.targetPageId) {
        const targetNode = nodeByPageId.get(port.targetPageId);
        if (!targetNode) continue;

        const isBackEdge = targetNode.col <= node.col && !node.isOrphan;
        port.isBackEdge = isBackEdge;

        const targetX = targetNode.x;
        const targetY = Math.round(targetNode.y + targetNode.height * 0.5);

        edges.push({
          id: `edge::${port.id}`,
          port,
          sourceX,
          sourceY,
          targetX,
          targetY,
          targetPageId: targetNode.pageId,
          isDashed: port.sourceKind === 'ticket' || port.sourceKind === 'email' || (!port.isExplicitTarget && port.sourceKind === 'auto-cta'),
          isBackEdge
        });
      } else if (port.terminalNodeId && terminalById.has(port.terminalNodeId)) {
        const term = terminalById.get(port.terminalNodeId)!;
        edges.push({
          id: `edge::${port.id}`,
          port,
          sourceX,
          sourceY,
          targetX: term.x,
          targetY: Math.round(term.y + term.height / 2),
          terminalNodeId: term.id,
          isDashed: false,
          isBackEdge: false
        });
      }
    }
  }

  return {
    nodes,
    terminals,
    edges,
    orphanNodes,
    width: Math.max(540, maxRight + FLOW_PAD_X),
    height: Math.max(420, maxBottom + FLOW_PAD_Y + 24),
    orphanSectionX,
    orphanSectionY,
    branchCount,
    orphanCount: orphanNodes.filter(n => n.isOrphan).length,
    funnelPageCount: funnelPages.length
  };
}

/**
 * Computes a clean Metro / Bus Route SVG path (straight horizontal main line +
 * rounded 90-degree transit elbows for downward/upward branches) and flat pill coordinates.
 */
export function buildRopePath(
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  isBackEdge = false
): { d: string; midX: number; midY: number } {
  if (isBackEdge) {
    // Clean rounded transit loop arching gracefully above the cards
    const lift = Math.min(180, Math.max(110, Math.abs(sx - tx) * 0.28));
    const topY = Math.min(sy, ty) - lift;
    const r = 20;
    const stemOut = sx + 28;
    const stemIn = tx - 28;
    const d = [
      `M ${sx} ${sy}`,
      `L ${stemOut - r} ${sy}`,
      `Q ${stemOut} ${sy} ${stemOut} ${sy - r}`,
      `L ${stemOut} ${topY + r}`,
      `Q ${stemOut} ${topY} ${stemOut - r} ${topY}`,
      `L ${stemIn + r} ${topY}`,
      `Q ${stemIn} ${topY} ${stemIn} ${topY + r}`,
      `L ${stemIn} ${ty - r}`,
      `Q ${stemIn} ${ty} ${stemIn + r} ${ty}`,
      `L ${tx} ${ty}`
    ].join(' ');
    return {
      d,
      midX: (stemOut + stemIn) / 2,
      midY: topY
    };
  }

  const dy = ty - sy;
  const dx = tx - sx;

  // Straight horizontal main transit rail (e.g. Page 1 ──── Page 2)
  if (Math.abs(dy) < 6 && dx > 0) {
    return {
      d: `M ${sx} ${sy} L ${tx} ${ty}`,
      midX: (sx + tx) / 2,
      midY: sy
    };
  }

  // Metro-style rounded 90-degree elbow for branches (e.g. NO peeling cleanly downward)
  const dir = dy >= 0 ? 1 : -1;
  const elbowX = sx + Math.min(44, Math.max(24, dx * 0.26));
  const maxR = Math.min(24, Math.abs(dy) / 2, Math.max(8, (tx - elbowX) / 2), Math.max(8, elbowX - sx));
  const r = Math.max(6, Math.round(maxR));

  const d = [
    `M ${sx} ${sy}`,
    `L ${elbowX - r} ${sy}`,
    `Q ${elbowX} ${sy} ${elbowX} ${sy + dir * r}`,
    `L ${elbowX} ${ty - dir * r}`,
    `Q ${elbowX} ${ty} ${elbowX + r} ${ty}`,
    `L ${tx} ${ty}`
  ].join(' ');

  // Place the route pill cleanly centered on the destination horizontal track with breathing room
  const flatStart = elbowX + r;
  const flatEnd = tx - 14;
  const midX = flatStart + Math.max(24, (flatEnd - flatStart) * 0.48);
  return {
    d,
    midX,
    midY: ty
  };
}

export interface RouteTraceResult {
  edgeIds: Set<string>;
  pageIds: Set<string>;
  terminalIds: Set<string>;
  destinationPageIds: Set<string>;
  destinationTerminalIds: Set<string>;
}

/**
 * Traces the full downstream guest journey starting from a clicked route edge
 * (e.g. clicking "YES" illuminates Page 1 → YES rail → Page 2 → Page 3 → E-Pass,
 * while clicking "NO" illuminates Page 1 → NO rail → Pop-up Modal / Decline page).
 */
export function traceRouteJourney(layout: PageFlowLayout, startEdgeId: string): RouteTraceResult {
  const edgeIds = new Set<string>();
  const pageIds = new Set<string>();
  const terminalIds = new Set<string>();
  const destinationPageIds = new Set<string>();
  const destinationTerminalIds = new Set<string>();

  const startEdge = layout.edges.find(e => e.id === startEdgeId);
  if (!startEdge) {
    return { edgeIds, pageIds, terminalIds, destinationPageIds, destinationTerminalIds };
  }

  edgeIds.add(startEdge.id);
  pageIds.add(startEdge.port.sourcePageId);

  if (startEdge.terminalNodeId) {
    terminalIds.add(startEdge.terminalNodeId);
    destinationTerminalIds.add(startEdge.terminalNodeId);
    return { edgeIds, pageIds, terminalIds, destinationPageIds, destinationTerminalIds };
  }

  if (!startEdge.targetPageId) {
    return { edgeIds, pageIds, terminalIds, destinationPageIds, destinationTerminalIds };
  }

  const visited = new Set<string>([startEdge.port.sourcePageId]);
  let currPageId: string | undefined = startEdge.targetPageId;

  while (currPageId && !visited.has(currPageId)) {
    visited.add(currPageId);
    pageIds.add(currPageId);
    destinationPageIds.add(currPageId);

    // Follow the primary outgoing continuation edge along this journey (excluding back-loops)
    const nextEdge = layout.edges.find(
      e =>
        e.port.sourcePageId === currPageId &&
        e.port.sourceKind !== 'secondary' &&
        !e.isBackEdge
    );
    if (!nextEdge) break;

    edgeIds.add(nextEdge.id);
    if (nextEdge.terminalNodeId) {
      terminalIds.add(nextEdge.terminalNodeId);
      destinationTerminalIds.add(nextEdge.terminalNodeId);
      break;
    }
    currPageId = nextEdge.targetPageId;
  }

  return { edgeIds, pageIds, terminalIds, destinationPageIds, destinationTerminalIds };
}

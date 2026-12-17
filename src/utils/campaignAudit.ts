import type { ActivationPage, CampaignGoal, CanvasCommentThread, EventConfig, WidgetItem, WidgetType } from '../types/editor.ts';
import {
  findRoutingChoiceWidget,
  normalizeCtaAction,
  resolveTargetPageIndex
} from '../components/editor/ctaActions.ts';
import { buildPageFlowLayout } from './pageFlowGraph.ts';
import { resolveEffectiveCampaignGoal } from './campaignGoals.ts';

export type AuditSeverity = 'blocker' | 'warning';
export type AuditScope = 'page' | 'campaign';

export type AuditCheckCode =
  | 'empty_page'
  | 'no_guest_action'
  | 'missing_cta'
  | 'dead_end_button'
  | 'missing_confirmation_ending'
  | 'goal_missing_form'
  | 'goal_missing_epass'
  | 'goal_missing_queue_pass'
  | 'goal_pass_mismatch'
  | 'goal_step_order'
  | 'goal_missing_contact'
  | 'goal_missing_ticket_pdf'
  | 'unreachable_page'
  | 'empty_url'
  | 'broken_target'
  | 'self_loop'
  | 'empty_form'
  | 'form_all_optional'
  | 'empty_choice'
  | 'duplicate_dual_route'
  | 'epass_missing_guest_info'
  | 'empty_media'
  | 'default_placeholder_text'
  | 'open_comments'
  | 'draft_project_title'
  | 'missing_public_slug'
  | 'missing_event_date';

export type AuditAutoFixKind =
  | 'add_button'
  | 'add_content'
  | 'add_form_for_epass'
  | 'add_goal_form_step'
  | 'add_ending_thankyou'
  | 'add_ending_epass'
  | 'add_ending_queue'
  | 'swap_to_epass'
  | 'swap_to_queue_pass'
  | 'complete_goal_flow'
  | 'adapt_goal_flow'
  | 'add_contact_fields'
  | 'add_ticket_pdf';

export interface AuditIssue {
  id: string;
  code: AuditCheckCode;
  severity: AuditSeverity;
  scope: AuditScope;
  pageId: string;
  pageIndex: number;
  pageLabel: string;
  widgetId?: string;
  widgetType?: WidgetType;
  edgeId?: string;
  title: string;
  detail: string;
  canQuickAddButton?: boolean;
  canQuickAddForm?: boolean;
  canQuickAddContent?: boolean;
  autoFixKind?: AuditAutoFixKind;
  /** Optional page/widget to open when fixing (e.g. previous page's button for an unlinked page). */
  linkFromPageIndex?: number;
  linkFromWidgetId?: string;
  linkFromWidgetType?: WidgetType;
  fixLabel: string;
}

export interface CampaignAuditContext {
  goal?: CampaignGoal;
  projectTitle?: string;
  publicSlug?: string;
  eventConfig?: EventConfig;
  ignoredIssueIds?: ReadonlyArray<string>;
  lang?: 'en' | 'id';
}

export interface CampaignAuditReport {
  explicitGoal: CampaignGoal;
  effectiveGoal: CampaignGoal;
  isGoalInferred: boolean;
  issues: AuditIssue[];
  blockers: AuditIssue[];
  warnings: AuditIssue[];
  ignoredWarnings: AuditIssue[];
  pageIssues: AuditIssue[];
  campaignIssues: AuditIssue[];
  issuesByPageId: Record<string, AuditIssue[]>;
  isReady: boolean;
  blockerCount: number;
  warningCount: number;
  ignoredCount: number;
  totalCount: number;
}

const DEFAULT_TEXT_PLACEHOLDERS = new Set([
  'WRITE YOUR TEXT HERE',
  'HEAD TITLE',
  'ADD HEADLINE HERE',
  'TYPE SOMETHING...'
]);

const DRAFT_TITLE_PATTERNS = new Set([
  'untitled',
  'untitled project',
  'untitled activation',
  'untitled activation drop',
  'untitled activation project',
  'new campaign',
  'new project'
]);

function friendlyPageLabel(page: ActivationPage, index: number): string {
  if (page.kind === 'ticket') return 'PDF Ticket';
  if (page.kind === 'email') return 'Guest Email';
  const raw = String(page.page_name || page.title || '').trim();
  if (!raw || raw === 'Untitled Page') return `Page ${index + 1}`;
  return `Page ${index + 1} · ${raw}`;
}

function hasInheritedStickyButton(pages: ReadonlyArray<ActivationPage>, page: ActivationPage): boolean {
  for (const p of pages) {
    if (p.id === page.id || p.kind === 'ticket' || p.kind === 'email') continue;
    for (const w of p.widget_tree || []) {
      if (w.type !== 'ActionButton' || w.isHidden) continue;
      if (w.props?.positionMode !== 'sticky-bottom') continue;
      const scope = w.props?.stickyScope || 'current';
      if (scope === 'all') return true;
      if (scope === 'custom' && Array.isArray(w.props?.stickyPageIds) && w.props.stickyPageIds.includes(page.id)) {
        return true;
      }
    }
  }
  return false;
}

function pageHasLocalCta(page: ActivationPage): boolean {
  return (page.widget_tree || []).some((w) => {
    if (w.isHidden) return false;
    if (w.type === 'ActionButton') return true;
    if (w.type === 'AccessVerification') return true;
    if (w.type === 'MenuCatalog' && w.props?.isCtaEnabled !== false && w.props?.showButton !== false && w.props?.showStickyButton !== false) return true;
    if (w.type === 'EngravingOrder') return true;
    if (w.type === 'RulesBriefing') return true;
    if (w.type === 'TimeSlotPicker') return true;
    if (w.type === 'HeroDrop' && (w.props?.isCtaEnabled || w.props?.showButton)) return true;
    return false;
  });
}

function checkModalLinks(
  modalProps: Record<string, any> | undefined,
  labelContext: string,
  page: ActivationPage,
  pageIndex: number,
  widget: WidgetItem,
  issues: AuditIssue[],
  suffix: string
) {
  if (!modalProps || typeof modalProps !== 'object') return;
  const pageLabel = friendlyPageLabel(page, pageIndex);

  if (modalProps.buttonAction === 'link' && !String(modalProps.buttonUrl || '').trim()) {
    issues.push({
      id: `empty_url::modal::${widget.id}::${suffix}::primary`,
      code: 'empty_url',
      severity: 'blocker',
      scope: 'page',
      pageId: page.id,
      pageIndex,
      pageLabel,
      widgetId: widget.id,
      widgetType: widget.type,
      title: 'Pop-up link is empty',
      detail: `“${modalProps.buttonText || labelContext}” inside the pop-up is set to External link, but no web link is entered.`,
      fixLabel: 'Edit button'
    });
  }

  if (
    modalProps.buttonLayout === 'dual' &&
    modalProps.secondaryButtonAction === 'link' &&
    !String(modalProps.secondaryButtonUrl || '').trim()
  ) {
    issues.push({
      id: `empty_url::modal::${widget.id}::${suffix}::secondary`,
      code: 'empty_url',
      severity: 'blocker',
      scope: 'page',
      pageId: page.id,
      pageIndex,
      pageLabel,
      widgetId: widget.id,
      widgetType: widget.type,
      title: 'Pop-up second link is empty',
      detail: `“${modalProps.secondaryButtonText || 'Button 2'}” inside the pop-up has no web link entered.`,
      fixLabel: 'Edit button'
    });
  }
}

/**
 * Goal-aware, path-level Pre-Flight audit engine.
 * Evaluates every reachable path from Page 1 against the Campaign Goal,
 * plus per-page UX logic and operational launch settings.
 */
export function auditCampaign(
  pages: ReadonlyArray<ActivationPage>,
  comments: ReadonlyArray<CanvasCommentThread> = [],
  context: CampaignAuditContext = {}
): CampaignAuditReport {
  const goalResolution = resolveEffectiveCampaignGoal(context.goal, pages);
  const { explicit: explicitGoal, effective: effectiveGoal, isInferred: isGoalInferred } = goalResolution;
  const ignoredSet = new Set(context.ignoredIssueIds || []);

  const rawIssues: AuditIssue[] = [];
  if (!Array.isArray(pages) || pages.length === 0) {
    return {
      explicitGoal,
      effectiveGoal,
      isGoalInferred,
      issues: [],
      blockers: [],
      warnings: [],
      ignoredWarnings: [],
      pageIssues: [],
      campaignIssues: [],
      issuesByPageId: {},
      isReady: true,
      blockerCount: 0,
      warningCount: 0,
      ignoredCount: 0,
      totalCount: 0
    };
  }

  const funnelEntries = pages
    .map((page, index) => ({ page, index }))
    .filter(({ page }) => page.kind !== 'ticket' && page.kind !== 'email');
  const funnelPageIdSet = new Set(funnelEntries.map(e => e.page.id));
  const lastFunnelEntry = funnelEntries.length > 0 ? funnelEntries[funnelEntries.length - 1] : null;
  const lastFunnelIndex = lastFunnelEntry ? lastFunnelEntry.index : -1;
  const hasTicketPdfPage = pages.some(p => p.kind === 'ticket');

  // 1. Reachability & Path-Level Graph Analysis via the Transit Flow Graph engine
  const flowLayout = buildPageFlowLayout(pages);
  const adjacency = new Map<string, Set<string>>();
  for (const edge of flowLayout.edges) {
    if (!edge.targetPageId) continue;
    if (!adjacency.has(edge.port.sourcePageId)) adjacency.set(edge.port.sourcePageId, new Set());
    adjacency.get(edge.port.sourcePageId)!.add(edge.targetPageId);
  }

  // BFS from Page 1 (Start) to know which pages are genuinely reachable on live paths + their true journey depth
  const reachableFromStart = new Set<string>();
  const distanceFromStart = new Map<string, number>();
  if (funnelEntries[0]) {
    const queue = [funnelEntries[0].page.id];
    reachableFromStart.add(funnelEntries[0].page.id);
    distanceFromStart.set(funnelEntries[0].page.id, 0);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      const curDist = distanceFromStart.get(cur) ?? 0;
      for (const nxt of adjacency.get(cur) || []) {
        if (!reachableFromStart.has(nxt)) {
          reachableFromStart.add(nxt);
          distanceFromStart.set(nxt, curDist + 1);
          queue.push(nxt);
        }
      }
    }
  }
  const hasUnreachableFunnelPages = funnelEntries.some(e => !reachableFromStart.has(e.page.id));

  for (const orphan of flowLayout.orphanNodes) {
    if (!orphan.isOrphan) continue;
    let linkFromPageIndex: number | undefined;
    let linkFromWidgetId: string | undefined;
    let linkFromWidgetType: WidgetType | undefined;
    for (let pi = orphan.pageIndex - 1; pi >= 0; pi--) {
      const prev = pages[pi];
      if (!prev || prev.kind === 'ticket' || prev.kind === 'email') continue;
      const cta = (prev.widget_tree || []).find(
        (w: WidgetItem) => !w.isHidden && (w.type === 'ActionButton' || w.type === 'AccessVerification' || w.type === 'MenuCatalog' || w.type === 'EngravingOrder' || w.type === 'RulesBriefing' || w.type === 'TimeSlotPicker' || (w.type === 'HeroDrop' && (w.props?.isCtaEnabled || w.props?.showButton)))
      );
      if (cta) {
        linkFromPageIndex = pi;
        linkFromWidgetId = cta.id;
        linkFromWidgetType = cta.type;
        break;
      }
    }

    rawIssues.push({
      id: `unreachable::${orphan.pageId}`,
      code: 'unreachable_page',
      severity: 'blocker',
      scope: 'page',
      pageId: orphan.pageId,
      pageIndex: orphan.pageIndex,
      pageLabel: friendlyPageLabel(orphan.page, orphan.pageIndex),
      linkFromPageIndex,
      linkFromWidgetId,
      linkFromWidgetType,
      title: 'Page isn’t linked from anywhere',
      detail: linkFromPageIndex !== undefined
        ? `Point a button on Page ${linkFromPageIndex + 1} to this page so guests can reach it.`
        : 'No button or choice option routes guests to this page yet.',
      fixLabel: linkFromPageIndex !== undefined ? `Link from Page ${linkFromPageIndex + 1}` : 'Open page'
    });
  }

  // Track path-level Goal milestones across reachable AND existing funnel pages
  let epassPageRef: { page: ActivationPage; index: number; widget: WidgetItem } | null = null;
  let queuePassPageRef: { page: ActivationPage; index: number; widget: WidgetItem } | null = null;
  let anyEpassPageRef: { page: ActivationPage; index: number; widget: WidgetItem } | null = null;
  let anyQueuePassPageRef: { page: ActivationPage; index: number; widget: WidgetItem } | null = null;
  let anyFormPageRef: { page: ActivationPage; index: number; widget: WidgetItem } | null = null;
  let anyTerminalEndingRef: { page: ActivationPage; index: number } | null = null;
  let passWithStrayForwardCtaRef: { page: ActivationPage; index: number; widget: WidgetItem } | null = null;
  let terminalThankYouRef: { page: ActivationPage; index: number } | null = null;
  let collectsGuestIdentity = false;
  let collectsDirectContact = false; // Email or WhatsApp/Phone for ticket/queue delivery
  let hasAnyReachableFormOrInput = false;
  let hasAnyFunnelFormOrInput = false;
  let firstReachableFormRef: { page: ActivationPage; index: number; widget: WidgetItem } | null = null;
  let lastReachableFunnelEntry = funnelEntries[0] || null;

  // 2. Per-page structural, routing, and widget logic checks
  for (const { page, index } of funnelEntries) {
    const pageLabel = friendlyPageLabel(page, index);
    const isReachable = reachableFromStart.has(page.id);
    if (isReachable) {
      lastReachableFunnelEntry = { page, index };
    }
    const widgets: WidgetItem[] = (page.widget_tree || []).filter((w: WidgetItem) => !w.isHidden);
    const isPassPage = widgets.some((w: WidgetItem) => w.type === 'GuestEPass' || w.type === 'LiveQueuePass');
    const hasFormWidget = widgets.some(
      (w: WidgetItem) =>
        w.type === 'RegistrationForm' ||
        w.type === 'RaffleForm' ||
        w.type === 'RsvpForm'
    );
    const hasVerificationWidget = widgets.some((w: WidgetItem) => w.type === 'AccessVerification');
    const hasInteractiveInput = hasFormWidget || hasVerificationWidget || widgets.some(
      (w: WidgetItem) => w.type === 'DocumentUpload' || w.type === 'MultipleChoice'
    );
    if (hasInteractiveInput) {
      hasAnyFunnelFormOrInput = true;
    }
    if (isReachable && hasInteractiveInput) {
      hasAnyReachableFormOrInput = true;
    }

    const hasContentWidgets = widgets.some((w: WidgetItem) => w.type !== 'ActionButton');
    const hasCountdown = widgets.some((w: WidgetItem) => w.type === 'CountdownTimer');
    const hasAnyCta = pageHasLocalCta(page) || hasInheritedStickyButton(pages, page);
    const hasOutgoingPageEdge = (adjacency.get(page.id)?.size || 0) > 0;
    if (
      index > 0 &&
      !isPassPage &&
      !hasInteractiveInput &&
      !hasOutgoingPageEdge &&
      hasContentWidgets
    ) {
      anyTerminalEndingRef = { page, index };
      if (isReachable) {
        terminalThankYouRef = { page, index };
      }
    }

    if (isPassPage && !passWithStrayForwardCtaRef) {
      const strayBtn = widgets.find(
        (w: WidgetItem) => w.type === 'ActionButton' && (normalizeCtaAction(w.props?.actionType) || 'submit') === 'submit'
      );
      if (strayBtn) {
        passWithStrayForwardCtaRef = { page, index, widget: strayBtn };
      }
    }

    // Check 2-0: Completely blank page or button-only page with zero visual/content design
    if (widgets.length === 0 || !hasContentWidgets) {
      rawIssues.push({
        id: `empty_page::${page.id}`,
        code: 'empty_page',
        severity: 'blocker',
        scope: 'page',
        pageId: page.id,
        pageIndex: index,
        pageLabel,
        title: widgets.length === 0 ? 'Page has no design yet' : 'Page has no content',
        detail: widgets.length === 0
          ? 'Add a media banner, text, form, or E-Pass so guests don’t see a blank screen.'
          : 'Add a banner, headline, or form above your button before submitting.',
        canQuickAddContent: true,
        autoFixKind: 'add_content',
        fixLabel: 'Add content'
      });
    } else if (
      funnelEntries.length === 1 &&
      !isPassPage &&
      !hasInteractiveInput &&
      !hasCountdown &&
      !hasAnyCta
    ) {
      rawIssues.push({
        id: `no_guest_action::${page.id}`,
        code: 'no_guest_action',
        severity: 'blocker',
        scope: 'page',
        pageId: page.id,
        pageIndex: index,
        pageLabel,
        title: 'Nothing for guests to do here',
        detail: 'Single-page campaigns need an action — add a button (link or pop-up), a registration form, or a next page.',
        canQuickAddButton: true,
        canQuickAddContent: true,
        autoFixKind: 'add_button',
        fixLabel: 'Add button'
      });
    }

    // Check 2a: Missing CTA button on pages where guests need a way to proceed or submit
    // Route-graph aware: allows intentional branch-leaf exits placed anywhere in the page list when all pages are reachable!
    const needsButton =
      !isPassPage &&
      (hasInteractiveInput ||
        (funnelEntries.length > 1 && index === 0) ||
        (funnelEntries.length > 1 && isReachable && !hasOutgoingPageEdge && hasUnreachableFunnelPages));

    if (needsButton && !hasAnyCta) {
      rawIssues.push({
        id: `missing_cta::${page.id}`,
        code: 'missing_cta',
        severity: 'blocker',
        scope: 'page',
        pageId: page.id,
        pageIndex: index,
        pageLabel,
        title: 'No button to continue',
        detail: hasInteractiveInput
          ? 'Guests fill out this step but have no Submit or Continue button.'
          : 'Guests on this page have no button to move to the next step.',
        canQuickAddButton: true,
        autoFixKind: 'add_button',
        fixLabel: 'Add button'
      });
    }

    for (const w of widgets) {
      // Track E-Pass / Queue Pass milestones (both reachable and anywhere in funnel so deleted steps never recommend duplicates!)
      if (w.type === 'GuestEPass') {
        if (!anyEpassPageRef) anyEpassPageRef = { page, index, widget: w };
        if (isReachable && !epassPageRef) epassPageRef = { page, index, widget: w };
      }
      if (w.type === 'LiveQueuePass') {
        if (!anyQueuePassPageRef) anyQueuePassPageRef = { page, index, widget: w };
        if (isReachable && !queuePassPageRef) queuePassPageRef = { page, index, widget: w };
      }

      // Track Registration / Guest Identity & Direct Contact fields
      if (w.type === 'RegistrationForm' || w.type === 'RaffleForm' || w.type === 'RsvpForm') {
        if (!anyFormPageRef) anyFormPageRef = { page, index, widget: w };
        if (isReachable && !firstReachableFormRef) {
          firstReachableFormRef = { page, index, widget: w };
        }
        const fields = Array.isArray(w.props?.fields) ? w.props.fields : [];
        if (fields.length === 0) {
          rawIssues.push({
            id: `empty_form::${w.id}`,
            code: 'empty_form',
            severity: 'blocker',
            scope: 'page',
            pageId: page.id,
            pageIndex: index,
            pageLabel,
            widgetId: w.id,
            widgetType: w.type,
            title: 'Form has no fields',
            detail: 'Add at least one input field (like Name or Email) so guests can register.',
            fixLabel: 'Edit form'
          });
        } else {
          const hasAnyRequired = fields.some((f: any) => f?.required !== false);
          if (!hasAnyRequired) {
            rawIssues.push({
              id: `form_all_optional::${w.id}`,
              code: 'form_all_optional',
              severity: 'warning',
              scope: 'page',
              pageId: page.id,
              pageIndex: index,
              pageLabel,
              widgetId: w.id,
              widgetType: w.type,
              title: 'All form fields are optional',
              detail: 'Guests could submit a completely blank form. Mark key fields required or ignore if intentional.',
              fixLabel: 'Edit form'
            });
          }

          const hasIdentity = fields.some((f: any) => {
            const type = String(f?.type || '').toLowerCase();
            const name = String(f?.name || '').toLowerCase();
            return type === 'email' || type === 'tel' || /email|name|nama|phone|whatsapp/.test(name);
          });
          const hasContact = fields.some((f: any) => {
            const type = String(f?.type || '').toLowerCase();
            const name = String(f?.name || '').toLowerCase();
            return type === 'email' || type === 'tel' || /email|phone|whatsapp|wa\b|hp\b/.test(name);
          });
          if (isReachable && hasIdentity) collectsGuestIdentity = true;
          if (isReachable && hasContact) collectsDirectContact = true;
        }
      }

      if (w.type === 'AccessVerification' && isReachable) {
        // Verified guests pull their name, contact, and database columns directly from the Invited List
        collectsGuestIdentity = true;
        collectsDirectContact = true;
      }

      if (w.type === 'FieldInput' && isReachable) {
        collectsGuestIdentity = true;
        const t = String(w.props?.type || '').toLowerCase();
        const label = String(w.props?.label || '').toLowerCase();
        if (t === 'email' || t === 'tel' || /email|phone|whatsapp/.test(label)) {
          collectsDirectContact = true;
        }
      }

      // Check 2b: MultipleChoice empty options & choice routing rules
      if (w.type === 'MultipleChoice') {
        const options = Array.isArray(w.props?.options) ? w.props.options : [];
        const validOptions = options.filter((o: any) => String(o?.label || '').trim().length > 0);
        if (validOptions.length === 0) {
          rawIssues.push({
            id: `empty_choice::${w.id}`,
            code: 'empty_choice',
            severity: 'blocker',
            scope: 'page',
            pageId: page.id,
            pageIndex: index,
            pageLabel,
            widgetId: w.id,
            widgetType: w.type,
            title: 'Choice block has no options',
            detail: 'Add at least one selectable option for guests.',
            fixLabel: 'Edit choices'
          });
        }

        const routingChoice = findRoutingChoiceWidget([w]);
        if (routingChoice) {
          for (const opt of options) {
            if (!opt) continue;
            const optName = String(opt.label || 'Choice option').trim();
            if (opt.routeAction === 'link' && !String(opt.routeUrl || '').trim()) {
              rawIssues.push({
                id: `empty_url::choice::${w.id}::${opt.id}`,
                code: 'empty_url',
                severity: 'blocker',
                scope: 'page',
                pageId: page.id,
                pageIndex: index,
                pageLabel,
                widgetId: w.id,
                widgetType: w.type,
                edgeId: `edge::${page.id}::choice::${w.id}::${opt.id}`,
                title: 'Choice link is empty',
                detail: `Option “${optName}” is set to open a link, but no URL is entered.`,
                fixLabel: 'Edit choices'
              });
            } else if (opt.routeAction === 'page') {
              const targetId = String(opt.routeTargetPageId || '').trim();
              if (targetId === page.id) {
                rawIssues.push({
                  id: `self_loop::choice::${w.id}::${opt.id}`,
                  code: 'self_loop',
                  severity: 'blocker',
                  scope: 'page',
                  pageId: page.id,
                  pageIndex: index,
                  pageLabel,
                  widgetId: w.id,
                  widgetType: w.type,
                  title: 'Choice loops back to same page',
                  detail: `Option “${optName}” points to this same page.`,
                  fixLabel: 'Edit choices'
                });
              } else if (targetId && !funnelPageIdSet.has(targetId)) {
                rawIssues.push({
                  id: `broken_target::choice::${w.id}::${opt.id}`,
                  code: 'broken_target',
                  severity: 'blocker',
                  scope: 'page',
                  pageId: page.id,
                  pageIndex: index,
                  pageLabel,
                  widgetId: w.id,
                  widgetType: w.type,
                  title: 'Choice points to a deleted page',
                  detail: `Option “${optName}” targets a page that no longer exists.`,
                  fixLabel: 'Edit choices'
                });
              }
            } else if (opt.routeAction === 'modal') {
              checkModalLinks(opt.routeModalProps, optName, page, index, w, rawIssues, `choice-${opt.id}`);
            }
          }
        }
      }

      // Check 2c: ActionButton, HeroDrop, AccessVerification & MenuCatalog CTA routes
      if (
        w.type === 'ActionButton' ||
        w.type === 'AccessVerification' ||
        w.type === 'EngravingOrder' ||
        w.type === 'RulesBriefing' ||
        w.type === 'TimeSlotPicker' ||
        (w.type === 'MenuCatalog' && w.props?.isCtaEnabled !== false && w.props?.showButton !== false && w.props?.showStickyButton !== false) ||
        (w.type === 'HeroDrop' && (w.props?.isCtaEnabled || w.props?.showButton))
      ) {
        const isHero = w.type === 'HeroDrop';
        const isVerification = w.type === 'AccessVerification';
        const isMenuCatalog = w.type === 'MenuCatalog';
        const isEngraving = w.type === 'EngravingOrder';
        const isRulesBriefing = w.type === 'RulesBriefing';
        const isTimeSlot = w.type === 'TimeSlotPicker';
        const isDual = !isVerification && !isMenuCatalog && !isEngraving && !isRulesBriefing && !isTimeSlot && w.props?.layoutMode === 'dual';
        const primaryLabel = String(
          isVerification
            ? (w.props?.buttonLabel || w.props?.label || 'VERIFY & CONTINUE')
            : isMenuCatalog
              ? (w.props?.buttonLabel || w.props?.label || w.props?.ctaLabel || 'JOIN QUEUE')
              : isEngraving
                ? (w.props?.confirmLabel || 'CONFIRM')
                : isRulesBriefing
                  ? (w.props?.agreeSlideLabel || 'SLIDE TO AGREE')
                  : isTimeSlot
                    ? 'CONFIRM & CONTINUE'
                    : isHero
                      ? (w.props?.buttonText || w.props?.ctaLabel || w.props?.label || 'Button')
                      : (w.props?.label || w.props?.buttonText || 'Button')
        ).trim();
        const primaryAction = (isVerification || isMenuCatalog || isRulesBriefing || isTimeSlot)
          ? 'submit'
          : (normalizeCtaAction(w.props?.actionType ?? w.props?.ctaActionType) || 'submit');
        const primaryTargetRaw = String(w.props?.targetPageId || w.props?.ctaTargetPageId || '').trim();
        const primaryUrl = String(w.props?.url || w.props?.ctaUrl || '').trim();
        const primaryEdgeId = `edge::${page.id}::primary::${w.id}`;

        if (primaryAction === 'link' && !primaryUrl) {
          rawIssues.push({
            id: `empty_url::primary::${w.id}`,
            code: 'empty_url',
            severity: 'blocker',
            scope: 'page',
            pageId: page.id,
            pageIndex: index,
            pageLabel,
            widgetId: w.id,
            widgetType: w.type,
            edgeId: primaryEdgeId,
            title: 'Button link is empty',
            detail: `“${primaryLabel}” is set to External URL, but no link is entered yet.`,
            fixLabel: 'Edit button'
          });
        } else if (primaryAction === 'submit') {
          if (primaryTargetRaw && primaryTargetRaw !== 'next') {
            if (primaryTargetRaw === page.id) {
              rawIssues.push({
                id: `self_loop::primary::${w.id}`,
                code: 'self_loop',
                severity: 'blocker',
                scope: 'page',
                pageId: page.id,
                pageIndex: index,
                pageLabel,
                widgetId: w.id,
                widgetType: w.type,
                edgeId: primaryEdgeId,
                title: 'Button loops to same page',
                detail: `“${primaryLabel}” routes back to ${pageLabel}.`,
                fixLabel: 'Edit button'
              });
            } else if (!funnelPageIdSet.has(primaryTargetRaw)) {
              rawIssues.push({
                id: `broken_target::primary::${w.id}`,
                code: 'broken_target',
                severity: 'blocker',
                scope: 'page',
                pageId: page.id,
                pageIndex: index,
                pageLabel,
                widgetId: w.id,
                widgetType: w.type,
                title: 'Button points to a deleted page',
                detail: `“${primaryLabel}” targets a page that was removed. Pick a new target page.`,
                fixLabel: 'Edit button'
              });
            }
          } else {
            const nextIdx = resolveTargetPageIndex(pages, index, '');
            if (nextIdx < 0) {
              if (hasFormWidget) {
                // Form's SUBMIT button has no confirmation screen after it!
                const endingKind: AuditAutoFixKind =
                  effectiveGoal === 'ticketing'
                    ? 'add_ending_epass'
                    : effectiveGoal === 'queue'
                      ? 'add_ending_queue'
                      : 'add_ending_thankyou';
                const endingCta =
                  effectiveGoal === 'ticketing'
                    ? 'Add E-Pass & Ticket'
                    : effectiveGoal === 'queue'
                      ? 'Add Queue Pass'
                      : 'Add Thank You Page';
                rawIssues.push({
                  id: `missing_confirmation::${page.id}::${w.id}`,
                  code: 'missing_confirmation_ending',
                  severity: 'blocker',
                  scope: 'page',
                  pageId: page.id,
                  pageIndex: index,
                  pageLabel,
                  widgetId: w.id,
                  widgetType: w.type,
                  autoFixKind: endingKind,
                  title: 'No confirmation after submit',
                  detail:
                    effectiveGoal === 'ticketing'
                      ? 'Guests submit this form but there’s no E-Pass confirmation page after it yet.'
                      : effectiveGoal === 'queue'
                        ? 'Guests submit this form but there’s no Live Queue Pass page after it yet.'
                        : 'Guests submit this form with no Thank You page or confirmation pop-up afterward.',
                  fixLabel: endingCta
                });
              } else if (isVerification) {
                rawIssues.push({
                  id: `dead_end::primary::${w.id}`,
                  code: 'dead_end_button',
                  severity: 'blocker',
                  scope: 'page',
                  pageId: page.id,
                  pageIndex: index,
                  pageLabel,
                  widgetId: w.id,
                  widgetType: w.type,
                  title: 'Invite Check has no next page',
                  detail: `“${primaryLabel}” has no page to open after verifying the guest. Pick a destination page or add a page after this step.`,
                  fixLabel: 'Choose target page'
                });
              } else if (!hasInteractiveInput) {
                rawIssues.push({
                  id: `dead_end::primary::${w.id}`,
                  code: 'dead_end_button',
                  severity: 'blocker',
                  scope: 'page',
                  pageId: page.id,
                  pageIndex: index,
                  pageLabel,
                  widgetId: w.id,
                  widgetType: w.type,
                  title: 'Button has nowhere to go',
                  detail: `“${primaryLabel}” is set to Next Page, but there’s no next page or form here. Link a URL, open a pop-up, or add a page.`,
                  fixLabel: 'Edit button'
                });
              }
            }
          }
        } else if (primaryAction === 'modal') {
          checkModalLinks(w.props?.modalProps, primaryLabel, page, index, w, rawIssues, 'primary');
        }

        // Secondary button checks in Dual layout
        if (isDual) {
          const secondaryLabel = String(w.props?.secondaryLabel || 'NO').trim();
          const secondaryAction = normalizeCtaAction(w.props?.secondaryActionType) || 'modal';
          const secondaryTargetRaw = String(w.props?.secondaryTargetPageId || '').trim();
          const secondaryUrl = String(w.props?.secondaryUrl || '').trim();
          const secondaryEdgeId = `edge::${page.id}::secondary::${w.id}`;

          if (secondaryAction === 'link' && !secondaryUrl) {
            rawIssues.push({
              id: `empty_url::secondary::${w.id}`,
              code: 'empty_url',
              severity: 'blocker',
              scope: 'page',
              pageId: page.id,
              pageIndex: index,
              pageLabel,
              widgetId: w.id,
              widgetType: w.type,
              edgeId: secondaryEdgeId,
              title: 'Second button link is empty',
              detail: `“${secondaryLabel}” is set to External URL, but no link is entered yet.`,
              fixLabel: 'Edit button'
            });
          } else if (secondaryAction === 'submit' && secondaryTargetRaw && secondaryTargetRaw !== 'next') {
            if (secondaryTargetRaw === page.id) {
              rawIssues.push({
                id: `self_loop::secondary::${w.id}`,
                code: 'self_loop',
                severity: 'blocker',
                scope: 'page',
                pageId: page.id,
                pageIndex: index,
                pageLabel,
                widgetId: w.id,
                widgetType: w.type,
                edgeId: secondaryEdgeId,
                title: 'Second button loops to same page',
                detail: `“${secondaryLabel}” routes back to ${pageLabel}.`,
                fixLabel: 'Edit button'
              });
            } else if (!funnelPageIdSet.has(secondaryTargetRaw)) {
              rawIssues.push({
                id: `broken_target::secondary::${w.id}`,
                code: 'broken_target',
                severity: 'blocker',
                scope: 'page',
                pageId: page.id,
                pageIndex: index,
                pageLabel,
                widgetId: w.id,
                widgetType: w.type,
                title: 'Second button points to deleted page',
                detail: `“${secondaryLabel}” targets a page that was removed.`,
                fixLabel: 'Edit button'
              });
            }
          } else if (secondaryAction === 'modal') {
            checkModalLinks(w.props?.secondaryModalProps, secondaryLabel, page, index, w, rawIssues, 'secondary');
          }

          if (primaryAction === 'submit' && secondaryAction === 'submit') {
            const pTargetIdx = resolveTargetPageIndex(pages, index, primaryTargetRaw);
            const sTargetIdx = resolveTargetPageIndex(pages, index, secondaryTargetRaw);
            if (pTargetIdx >= 0 && pTargetIdx === sTargetIdx) {
              const destLabel = friendlyPageLabel(pages[pTargetIdx], pTargetIdx);
              rawIssues.push({
                id: `duplicate_dual::${w.id}`,
                code: 'duplicate_dual_route',
                severity: 'warning',
                scope: 'page',
                pageId: page.id,
                pageIndex: index,
                pageLabel,
                widgetId: w.id,
                widgetType: w.type,
                edgeId: secondaryEdgeId,
                title: 'Both buttons go to the same page',
                detail: `“${primaryLabel}” and “${secondaryLabel}” both lead to ${destLabel}.`,
                fixLabel: 'Edit button'
              });
            }
          }
        }
      }

      // Check 2d: Empty HeroDrop media banner
      if (w.type === 'HeroDrop') {
        const hasImage = Boolean(String(w.props?.imageUrl || w.props?.bgImage || '').trim()) && w.props?.isSolidSpace !== true;
        const hasText = Boolean(
          w.props?.showBannerText &&
          (String(w.props?.headline || w.props?.title || '').trim() || String(w.props?.subheadline || '').trim())
        );
        const hasLogo = Boolean(w.props?.showBrandLogo && String(w.props?.brandLogoUrl || '').trim());
        if (!hasImage && !hasText && !hasLogo) {
          rawIssues.push({
            id: `empty_media::${w.id}`,
            code: 'empty_media',
            severity: 'warning',
            scope: 'page',
            pageId: page.id,
            pageIndex: index,
            pageLabel,
            widgetId: w.id,
            widgetType: w.type,
            title: 'Media banner has no image',
            detail: 'Upload a cover image or add banner text so guests don’t see a blank block.',
            fixLabel: 'Add media'
          });
        }
      }

      // Check 2e: Default placeholder copy still untouched on TextBanner
      if (w.type === 'TextBanner') {
        const txt = String(w.props?.content || w.props?.text || '').trim();
        if (!txt || DEFAULT_TEXT_PLACEHOLDERS.has(txt.toUpperCase())) {
          rawIssues.push({
            id: `placeholder_text::${w.id}`,
            code: 'default_placeholder_text',
            severity: 'warning',
            scope: 'page',
            pageId: page.id,
            pageIndex: index,
            pageLabel,
            widgetId: w.id,
            widgetType: w.type,
            title: 'Text block still has placeholder copy',
            detail: 'Replace the empty or default text before publishing.',
            fixLabel: 'Edit text'
          });
        }
      }
    }
  }

  // 3. Goal-Aware & Path-Level Completeness Checks (Mirrors Project Settings' canonical flow engine 1:1!)
  const anchorEntry = lastReachableFunnelEntry || lastFunnelEntry;
  const resolvedEpassRef = epassPageRef || anyEpassPageRef;
  const resolvedQueueRef = queuePassPageRef || anyQueuePassPageRef;
  const resolvedPassRef = resolvedEpassRef || resolvedQueueRef;
  const resolvedThankYouRef = terminalThankYouRef || anyTerminalEndingRef;

  // 3a. Out-of-order Pass before Form -> compare true guest journey depth (BFS from Page 1) when reachable,
  // falling back to array order only if unreachable. That way freestyle non-linear page order (e.g. P1 -> P3 Form -> P2 Pass) is 100% valid!
  const isPassBeforeForm = Boolean(
    resolvedPassRef &&
      anyFormPageRef &&
      (() => {
        const passDist = distanceFromStart.get(resolvedPassRef.page.id);
        const formDist = distanceFromStart.get(anyFormPageRef.page.id);
        if (passDist !== undefined && formDist !== undefined) {
          return passDist < formDist;
        }
        return resolvedPassRef.index < anyFormPageRef.index;
      })()
  );
  if (isPassBeforeForm && resolvedPassRef) {
    // Suppress bogus "missing confirmation after submit" on the displaced Form page since the Pass already exists
    for (let i = rawIssues.length - 1; i >= 0; i--) {
      if (rawIssues[i].code === 'missing_confirmation_ending') {
        rawIssues.splice(i, 1);
      }
    }
    rawIssues.push({
      id: `goal_step_order::${resolvedPassRef.page.id}`,
      code: 'goal_step_order',
      severity: 'blocker',
      scope: 'page',
      pageId: resolvedPassRef.page.id,
      pageIndex: resolvedPassRef.index,
      pageLabel: friendlyPageLabel(resolvedPassRef.page, resolvedPassRef.index),
      autoFixKind: 'adapt_goal_flow',
      title: 'Pass page is placed before the form',
      detail: 'Guests see the pass before registering. Reorder steps to Cover → Registration → Pass and rewire automatically.',
      fixLabel: 'Fix Step Order'
    });
  } else if (passWithStrayForwardCtaRef) {
    // Strip duplicate dead_end_button on the same stray CONTINUE button so the user sees one crisp Pass cleanup fix
    for (let i = rawIssues.length - 1; i >= 0; i--) {
      if (
        rawIssues[i].code === 'dead_end_button' &&
        rawIssues[i].widgetId === passWithStrayForwardCtaRef.widget.id
      ) {
        rawIssues.splice(i, 1);
      }
    }
    rawIssues.push({
      id: `goal_step_order::stray_cta::${passWithStrayForwardCtaRef.page.id}`,
      code: 'goal_step_order',
      severity: 'blocker',
      scope: 'page',
      pageId: passWithStrayForwardCtaRef.page.id,
      pageIndex: passWithStrayForwardCtaRef.index,
      pageLabel: friendlyPageLabel(passWithStrayForwardCtaRef.page, passWithStrayForwardCtaRef.index),
      widgetId: passWithStrayForwardCtaRef.widget.id,
      widgetType: 'ActionButton',
      autoFixKind: 'adapt_goal_flow',
      title: 'Pass page has a stray Continue button',
      detail: 'Pass screens are final confirmation steps. Remove this forward button so guests stay on their pass cleanly.',
      fixLabel: 'Clean Pass Button'
    });
  }

  const alreadyFlaggedMissingConfirmation = rawIssues.some(i => i.code === 'missing_confirmation_ending');

  if (explicitGoal === 'ticketing' && anchorEntry) {
    if (resolvedEpassRef && !hasAnyFunnelFormOrInput) {
      // User has E-Pass (e.g. deleted Page 2 Registration) -> recommend inserting Page 2 Registration BEFORE E-Pass!
      rawIssues.push({
        id: `goal_missing_form::${resolvedEpassRef.page.id}`,
        code: 'goal_missing_form',
        severity: 'blocker',
        scope: 'page',
        pageId: resolvedEpassRef.page.id,
        pageIndex: resolvedEpassRef.index,
        pageLabel: friendlyPageLabel(resolvedEpassRef.page, resolvedEpassRef.index),
        autoFixKind: 'adapt_goal_flow',
        title: 'Missing Registration step before E-Pass',
        detail: 'Insert a Guest Registration page before this E-Pass and wire Page 1 → Registration → E-Pass automatically.',
        fixLabel: 'Restore Registration Step'
      });
    } else if (!resolvedEpassRef && !alreadyFlaggedMissingConfirmation) {
      if (resolvedQueueRef && !hasAnyFunnelFormOrInput) {
        rawIssues.push({
          id: `goal_missing_epass::${resolvedQueueRef.page.id}`,
          code: 'goal_missing_epass',
          severity: 'blocker',
          scope: 'page',
          pageId: resolvedQueueRef.page.id,
          pageIndex: resolvedQueueRef.index,
          pageLabel: friendlyPageLabel(resolvedQueueRef.page, resolvedQueueRef.index),
          autoFixKind: 'adapt_goal_flow',
          title: 'Restore Registration & Swap to E-Pass',
          detail: 'Insert Guest Registration before this page and convert it into a QR E-Pass + PDF Ticket automatically.',
          fixLabel: 'Fix Ticketing Flow'
        });
      } else if (resolvedQueueRef) {
        // Switched Live Queue -> Ticketing: convert the existing pass page in-place!
        rawIssues.push({
          id: `goal_missing_epass::${resolvedQueueRef.page.id}`,
          code: 'goal_missing_epass',
          severity: 'blocker',
          scope: 'page',
          pageId: resolvedQueueRef.page.id,
          pageIndex: resolvedQueueRef.index,
          pageLabel: friendlyPageLabel(resolvedQueueRef.page, resolvedQueueRef.index),
          autoFixKind: 'swap_to_epass',
          title: 'Swap Queue Pass to Guest E-Pass',
          detail: 'This campaign is set to Event Ticketing. Convert this Queue Pass page into a QR E-Pass + PDF Ticket without adding extra pages.',
          fixLabel: 'Swap to E-Pass'
        });
      } else if (hasAnyFunnelFormOrInput && resolvedThankYouRef) {
        // Switched Form/Raffle -> Ticketing: convert existing Thank You ending into E-Pass!
        rawIssues.push({
          id: `goal_missing_epass::${resolvedThankYouRef.page.id}`,
          code: 'goal_missing_epass',
          severity: 'blocker',
          scope: 'page',
          pageId: resolvedThankYouRef.page.id,
          pageIndex: resolvedThankYouRef.index,
          pageLabel: friendlyPageLabel(resolvedThankYouRef.page, resolvedThankYouRef.index),
          autoFixKind: 'swap_to_epass',
          title: 'Convert ending to Guest E-Pass',
          detail: 'Replace this confirmation screen with a QR E-Pass + PDF Ticket so guests receive their pass right after registering.',
          fixLabel: 'Convert to E-Pass'
        });
      } else if (!hasAnyFunnelFormOrInput) {
        // Switched single-page Announcement/Blank (or [Cover, Thank You]) -> Ticketing: 1-click complete flow!
        rawIssues.push({
          id: `goal_missing_epass::${anchorEntry.page.id}`,
          code: 'goal_missing_epass',
          severity: 'blocker',
          scope: 'page',
          pageId: anchorEntry.page.id,
          pageIndex: anchorEntry.index,
          pageLabel: friendlyPageLabel(anchorEntry.page, anchorEntry.index),
          autoFixKind: 'complete_goal_flow',
          title: 'Ticketing goal needs Registration & E-Pass',
          detail: 'Auto-add the Registration Form, QR E-Pass, and PDF Ticket steps while keeping your existing cover page intact.',
          fixLabel: 'Complete Ticketing Flow'
        });
      } else {
        const targetForEnding = firstReachableFormRef || anyFormPageRef || anchorEntry;
        rawIssues.push({
          id: `goal_missing_epass::${targetForEnding.page.id}`,
          code: 'goal_missing_epass',
          severity: 'blocker',
          scope: 'page',
          pageId: targetForEnding.page.id,
          pageIndex: targetForEnding.index,
          pageLabel: friendlyPageLabel(targetForEnding.page, targetForEnding.index),
          autoFixKind: 'add_ending_epass',
          title: 'Ticketing goal needs an E-Pass page',
          detail: 'No reachable path ends with a Guest E-Pass QR ticket yet. Auto-add one and wire it automatically.',
          fixLabel: 'Add E-Pass & Ticket'
        });
      }
    }
    if (resolvedEpassRef && !hasTicketPdfPage) {
      rawIssues.push({
        id: `goal_missing_ticket_pdf::${resolvedEpassRef.page.id}`,
        code: 'goal_missing_ticket_pdf',
        severity: 'warning',
        scope: 'page',
        pageId: resolvedEpassRef.page.id,
        pageIndex: resolvedEpassRef.index,
        pageLabel: friendlyPageLabel(resolvedEpassRef.page, resolvedEpassRef.index),
        autoFixKind: 'add_ticket_pdf',
        title: 'No downloadable PDF Ticket page yet',
        detail: 'Add a PDF Ticket layout so guests can save a printable ticket, or ignore if on-screen QR is enough.',
        fixLabel: 'Add PDF Ticket'
      });
    }
  }

  if (explicitGoal === 'queue' && anchorEntry) {
    if (resolvedQueueRef && !hasAnyFunnelFormOrInput) {
      rawIssues.push({
        id: `goal_missing_form::${resolvedQueueRef.page.id}`,
        code: 'goal_missing_form',
        severity: 'blocker',
        scope: 'page',
        pageId: resolvedQueueRef.page.id,
        pageIndex: resolvedQueueRef.index,
        pageLabel: friendlyPageLabel(resolvedQueueRef.page, resolvedQueueRef.index),
        autoFixKind: 'adapt_goal_flow',
        title: 'Missing Check-In form before Queue Pass',
        detail: 'Insert a Guest Registration page before this Live Queue Pass and wire Page 1 → Registration → Queue Pass automatically.',
        fixLabel: 'Restore Registration Step'
      });
    } else if (!resolvedQueueRef && !alreadyFlaggedMissingConfirmation) {
      if (resolvedEpassRef && !hasAnyFunnelFormOrInput) {
        rawIssues.push({
          id: `goal_missing_queue_pass::${resolvedEpassRef.page.id}`,
          code: 'goal_missing_queue_pass',
          severity: 'blocker',
          scope: 'page',
          pageId: resolvedEpassRef.page.id,
          pageIndex: resolvedEpassRef.index,
          pageLabel: friendlyPageLabel(resolvedEpassRef.page, resolvedEpassRef.index),
          autoFixKind: 'adapt_goal_flow',
          title: 'Restore Registration & Swap to Queue Pass',
          detail: 'Insert Guest Registration before this page and convert it cleanly into a Live Queue Pass.',
          fixLabel: 'Fix Live Queue Flow'
        });
      } else if (resolvedEpassRef) {
        // Switched Ticketing -> Live Queue: convert existing E-Pass page in-place (never chain E-Pass -> Live Queue!)
        rawIssues.push({
          id: `goal_missing_queue_pass::${resolvedEpassRef.page.id}`,
          code: 'goal_missing_queue_pass',
          severity: 'blocker',
          scope: 'page',
          pageId: resolvedEpassRef.page.id,
          pageIndex: resolvedEpassRef.index,
          pageLabel: friendlyPageLabel(resolvedEpassRef.page, resolvedEpassRef.index),
          autoFixKind: 'swap_to_queue_pass',
          title: 'Swap E-Pass to Live Queue Pass',
          detail: 'This campaign is set to Live Queue. Convert this E-Pass page into a Live Queue Pass cleanly in place.',
          fixLabel: 'Swap to Queue Pass'
        });
      } else if (hasAnyFunnelFormOrInput && resolvedThankYouRef) {
        // Switched Form/Raffle -> Live Queue: convert existing Thank You ending into Queue Pass!
        rawIssues.push({
          id: `goal_missing_queue_pass::${resolvedThankYouRef.page.id}`,
          code: 'goal_missing_queue_pass',
          severity: 'blocker',
          scope: 'page',
          pageId: resolvedThankYouRef.page.id,
          pageIndex: resolvedThankYouRef.index,
          pageLabel: friendlyPageLabel(resolvedThankYouRef.page, resolvedThankYouRef.index),
          autoFixKind: 'swap_to_queue_pass',
          title: 'Convert ending to Live Queue Pass',
          detail: 'Replace this confirmation screen with a Live Queue Pass so guests receive their queue number right after check-in.',
          fixLabel: 'Convert to Queue Pass'
        });
      } else if (!hasAnyFunnelFormOrInput) {
        // Switched single-page Announcement/Blank -> Live Queue: 1-click complete flow!
        rawIssues.push({
          id: `goal_missing_queue_pass::${anchorEntry.page.id}`,
          code: 'goal_missing_queue_pass',
          severity: 'blocker',
          scope: 'page',
          pageId: anchorEntry.page.id,
          pageIndex: anchorEntry.index,
          pageLabel: friendlyPageLabel(anchorEntry.page, anchorEntry.index),
          autoFixKind: 'complete_goal_flow',
          title: 'Live Queue goal needs Check-In & Queue Pass',
          detail: 'Auto-add the Guest Check-In Form and Live Queue Pass while keeping your existing cover page intact.',
          fixLabel: 'Complete Queue Flow'
        });
      } else {
        const targetForEnding = firstReachableFormRef || anyFormPageRef || anchorEntry;
        rawIssues.push({
          id: `goal_missing_queue_pass::${targetForEnding.page.id}`,
          code: 'goal_missing_queue_pass',
          severity: 'blocker',
          scope: 'page',
          pageId: targetForEnding.page.id,
          pageIndex: targetForEnding.index,
          pageLabel: friendlyPageLabel(targetForEnding.page, targetForEnding.index),
          autoFixKind: 'add_ending_queue',
          title: 'Live Queue goal needs a Queue Pass page',
          detail: 'No reachable path issues a Live Queue number yet. Auto-add a Live Queue Pass page now.',
          fixLabel: 'Add Queue Pass'
        });
      }
    }
  }

  if ((explicitGoal === 'raffle' || explicitGoal === 'form') && anchorEntry) {
    if (resolvedPassRef) {
      rawIssues.push({
        id: `goal_pass_mismatch::${resolvedPassRef.page.id}`,
        code: 'goal_pass_mismatch',
        severity: 'blocker',
        scope: 'page',
        pageId: resolvedPassRef.page.id,
        pageIndex: resolvedPassRef.index,
        pageLabel: friendlyPageLabel(resolvedPassRef.page, resolvedPassRef.index),
        autoFixKind: 'adapt_goal_flow',
        title: explicitGoal === 'raffle'
          ? 'Raffle uses Entry Confirmed instead of a Pass'
          : 'Form uses Thank You instead of a Pass',
        detail: 'Convert this pass screen into a clean confirmation ending and remove unused ticket pages.',
        fixLabel: explicitGoal === 'raffle' ? 'Convert to Entry Confirmed' : 'Convert to Thank You'
      });
    }
    if (!hasAnyFunnelFormOrInput) {
      const targetAnchor = resolvedPassRef || resolvedThankYouRef || anchorEntry;
      const hasExistingEnding = Boolean(resolvedPassRef || resolvedThankYouRef);
      rawIssues.push({
        id: `goal_missing_form::${targetAnchor.page.id}`,
        code: 'goal_missing_form',
        severity: 'blocker',
        scope: 'page',
        pageId: targetAnchor.page.id,
        pageIndex: targetAnchor.index,
        pageLabel: friendlyPageLabel(targetAnchor.page, targetAnchor.index),
        autoFixKind: hasExistingEnding ? 'adapt_goal_flow' : 'complete_goal_flow',
        title: hasExistingEnding
          ? (explicitGoal === 'raffle' ? 'Missing Raffle Entry step before confirmation' : 'Missing Form step before confirmation')
          : (explicitGoal === 'raffle' ? 'Raffle goal needs an entry flow' : 'Form goal needs a form flow'),
        detail: hasExistingEnding
          ? 'Insert the form step right before your confirmation page and wire the flow automatically.'
          : 'Auto-add the form and confirmation screen while keeping your existing page design intact.',
        fixLabel: hasExistingEnding
          ? (explicitGoal === 'raffle' ? 'Restore Raffle Form' : 'Restore Form Step')
          : (explicitGoal === 'raffle' ? 'Complete Raffle Flow' : 'Complete Form Flow')
      });
    }
  }

  // Contact channel requirement: Ticketing & Live Queue forms MUST collect Email or WhatsApp to deliver passes/notifications
  if (
    (effectiveGoal === 'ticketing' || effectiveGoal === 'queue') &&
    firstReachableFormRef &&
    !collectsDirectContact &&
    (firstReachableFormRef.widget.props?.fields || []).length > 0
  ) {
    rawIssues.push({
      id: `goal_missing_contact::${firstReachableFormRef.widget.id}`,
      code: 'goal_missing_contact',
      severity: 'blocker',
      scope: 'page',
      pageId: firstReachableFormRef.page.id,
      pageIndex: firstReachableFormRef.index,
      pageLabel: friendlyPageLabel(firstReachableFormRef.page, firstReachableFormRef.index),
      widgetId: firstReachableFormRef.widget.id,
      widgetType: firstReachableFormRef.widget.type,
      autoFixKind: 'add_contact_fields',
      title: effectiveGoal === 'ticketing' ? 'Form needs Email or WhatsApp for ticket delivery' : 'Form needs WhatsApp or Email to call queue turns',
      detail: 'Add an Email or WhatsApp field so guests can actually receive their pass or turn notification.',
      fixLabel: 'Add Contact Fields'
    });
  }

  // Cross-page E-Pass / Queue Pass missing form check (only for Auto / Blank Canvas when goal_missing_form wasn't already flagged)
  const activePassRef = epassPageRef || queuePassPageRef;
  const alreadyFlaggedGoalMissingForm = rawIssues.some(i => i.code === 'goal_missing_form');
  if (activePassRef && !collectsGuestIdentity && !alreadyFlaggedGoalMissingForm) {
    const { page, index, widget } = activePassRef;
    rawIssues.push({
      id: `epass_no_form::${page.id}`,
      code: 'epass_missing_guest_info',
      severity: 'warning',
      scope: 'page',
      pageId: page.id,
      pageIndex: index,
      pageLabel: friendlyPageLabel(page, index),
      widgetId: widget.id,
      widgetType: widget.type,
      canQuickAddForm: true,
      autoFixKind: 'add_form_for_epass',
      title: widget.type === 'LiveQueuePass' ? 'Queue Pass has no check-in form' : 'E-Pass has no registration form',
      detail: 'No page collects guest Name or Email yet, so generated passes won’t show guest details.',
      fixLabel: 'Add & setup form'
    });
  }

  // 4. Open review comments grouped per page
  const openByPage = new Map<string, number>();
  for (const thread of comments) {
    if (!thread || thread.status === 'resolved') continue;
    openByPage.set(thread.pageId, (openByPage.get(thread.pageId) || 0) + 1);
  }
  for (const [pageId, count] of openByPage.entries()) {
    const idx = pages.findIndex(p => p.id === pageId);
    if (idx < 0) continue;
    rawIssues.push({
      id: `open_comments::${pageId}`,
      code: 'open_comments',
      severity: 'warning',
      scope: 'page',
      pageId,
      pageIndex: idx,
      pageLabel: friendlyPageLabel(pages[idx], idx),
      title: `${count} unresolved ${count === 1 ? 'comment' : 'comments'}`,
      detail: 'Review and resolve feedback from teammates or Superadmin.',
      fixLabel: 'View comments'
    });
  }

  // 5. Campaign-Level Operational Launch Checks (only evaluated when context passes metadata)
  const rootPage = funnelEntries[0]?.page || pages[0];
  if (context.projectTitle !== undefined) {
    const cleanedTitle = String(context.projectTitle || '').trim().toLowerCase();
    if (!cleanedTitle || DRAFT_TITLE_PATTERNS.has(cleanedTitle)) {
      rawIssues.push({
        id: 'campaign::draft_title',
        code: 'draft_project_title',
        severity: 'warning',
        scope: 'campaign',
        pageId: rootPage.id,
        pageIndex: 0,
        pageLabel: 'Launch Settings',
        title: 'Campaign still has a draft title',
        detail: 'Give this campaign a clear name before sharing or submitting for review.',
        fixLabel: 'Edit launch settings'
      });
    }
  }

  if (context.publicSlug !== undefined) {
    const cleanedSlug = String(context.publicSlug || '').trim();
    if (!cleanedSlug || /\s/.test(cleanedSlug) || cleanedSlug === 'untitled-drop') {
      rawIssues.push({
        id: 'campaign::missing_slug',
        code: 'missing_public_slug',
        severity: 'warning',
        scope: 'campaign',
        pageId: rootPage.id,
        pageIndex: 0,
        pageLabel: 'Launch Settings',
        title: 'Public web link needs cleanup',
        detail: 'Set a clean link ending (e.g. air-max-day-2026) for your live events.707.co.id link.',
        fixLabel: 'Edit launch settings'
      });
    }
  }

  if (
    (effectiveGoal === 'ticketing' || effectiveGoal === 'queue') &&
    context.eventConfig !== undefined
  ) {
    const ec = context.eventConfig;
    const missingSingleDate = (ec.eventType || 'single') === 'single' && !String(ec.eventDate || '').trim();
    const missingMultiDates = ec.eventType === 'multiday' && (!String(ec.startDate || '').trim() || !String(ec.endDate || '').trim());
    if (missingSingleDate || missingMultiDates) {
      rawIssues.push({
        id: 'campaign::missing_event_date',
        code: 'missing_event_date',
        severity: 'warning',
        scope: 'campaign',
        pageId: rootPage.id,
        pageIndex: 0,
        pageLabel: 'Launch Settings',
        title: 'Event date is not set yet',
        detail: 'Set the event schedule so guest passes and check-in windows display the right date.',
        fixLabel: 'Edit launch settings'
      });
    }
  }

  // Localize all user-facing audit strings cleanly to Indonesian when requested
  const localizedIssues = context.lang === 'id' ? rawIssues.map(localizeAuditIssueToId) : rawIssues;

  // Separate Blockers (strictly required) vs Active Warnings vs Ignored Warnings
  const blockers = localizedIssues.filter(i => i.severity === 'blocker');
  const allWarnings = localizedIssues.filter(i => i.severity === 'warning');
  const warnings = allWarnings.filter(i => !ignoredSet.has(i.id));
  const ignoredWarnings = allWarnings.filter(i => ignoredSet.has(i.id));
  const issues = [...blockers, ...warnings];

  const pageIssues = issues.filter(i => i.scope === 'page');
  const campaignIssues = issues.filter(i => i.scope === 'campaign');

  const issuesByPageId: Record<string, AuditIssue[]> = {};
  for (const issue of pageIssues) {
    if (!issuesByPageId[issue.pageId]) issuesByPageId[issue.pageId] = [];
    issuesByPageId[issue.pageId].push(issue);
  }

  return {
    explicitGoal,
    effectiveGoal,
    isGoalInferred,
    issues,
    blockers,
    warnings,
    ignoredWarnings,
    pageIssues,
    campaignIssues,
    issuesByPageId,
    isReady: blockers.length === 0 && warnings.length === 0,
    blockerCount: blockers.length,
    warningCount: warnings.length,
    ignoredCount: ignoredWarnings.length,
    totalCount: issues.length
  };
}

function localizePageLabelId(label: string): string {
  if (label === 'PDF Ticket') return 'Tiket PDF';
  if (label === 'Guest Email') return 'Email Tamu';
  if (label === 'Launch Settings') return 'Pengaturan Tayang';
  return label.replace(/^Page (\d+)/, 'Halaman $1');
}

function localizeAuditIssueToId(issue: AuditIssue): AuditIssue {
  const pageLabel = localizePageLabelId(issue.pageLabel);
  const fixLabelMap: Record<string, string> = {
    'Add content': 'Tambah isi',
    'Add button': 'Tambah tombol',
    'Edit button': 'Edit tombol',
    'Edit form': 'Edit formulir',
    'Edit choice': 'Edit pilihan',
    'Edit image': 'Edit gambar',
    'Edit text': 'Edit teks',
    'View comments': 'Lihat komentar',
    'Edit launch settings': 'Buka pengaturan',
    'Fix page link': 'Perbaiki link halaman',
    'Connect page': 'Hubungkan halaman',
    'Add & set up form': 'Tambah & atur formulir',
    'Add & setup form': 'Tambah & atur formulir',
    'Add registration form': 'Tambah formulir daftar',
    'Add E-Pass page': 'Tambah halaman tiket QR',
    'Add Queue Pass': 'Tambah nomor antrean',
    'Add Thank You page': 'Tambah halaman terima kasih',
    'Add PDF Ticket': 'Tambah Tiket PDF',
    'Add Email or WhatsApp': 'Tambah Email / WhatsApp',
    'Restore Registration Step': 'Pulihkan Langkah Formulir',
    'Fix Step Order': 'Perbaiki Urutan Halaman',
    'Clean Pass Button': 'Rapikan Tombol Tiket',
    'Convert to Entry Confirmed': 'Ubah ke Konfirmasi Masuk',
    'Switch to E-Pass': 'Ubah ke Tiket QR',
    'Switch to Queue Pass': 'Ubah ke Nomor Antrean',
    'Adapt campaign flow': 'Sesuaikan alur kampanye',
    'Complete flow': 'Lengkapi alur'
  };
  const fixLabel = fixLabelMap[issue.fixLabel] || issue.fixLabel;

  const byCode: Partial<Record<AuditCheckCode, { title: string; detail: string }>> = {
    empty_page: {
      title: 'Halaman masih kosong',
      detail: 'Tambahkan gambar, teks, formulir, atau tombol agar halaman tidak kosong saat dibuka tamu.'
    },
    no_guest_action: {
      title: 'Belum ada tombol atau aksi untuk tamu',
      detail: 'Tambahkan tombol, formulir, atau hitung mundur supaya tamu tahu langkah selanjutnya.'
    },
    missing_cta: {
      title: 'Belum ada tombol untuk lanjut',
      detail: 'Tambahkan tombol di halaman ini supaya tamu bisa melanjutkan ke halaman berikutnya.'
    },
    dead_end_button: {
      title: 'Tombol belum diarahkan ke mana pun',
      detail: 'Pilih tujuan tombol (pindah halaman, buka link, atau tampilkan pop-up).'
    },
    missing_confirmation_ending: {
      title: 'Belum ada halaman penutup setelah formulir',
      detail: 'Tambahkan halaman Terima Kasih atau Tiket QR agar tamu tahu pendaftaran berhasil.'
    },
    goal_missing_form: {
      title: 'Formulir pendaftaran belum ada',
      detail: 'Jenis kampanye ini membutuhkan halaman formulir agar tamu bisa mengisi data.'
    },
    goal_missing_epass: {
      title: 'Halaman Tiket QR belum ada',
      detail: 'Tambahkan blok Tiket QR di halaman akhir agar tamu menerima pass setelah mendaftar.'
    },
    goal_missing_queue_pass: {
      title: 'Halaman Nomor Antrean belum ada',
      detail: 'Tambahkan blok Nomor Antrean agar tamu mendapatkan nomor antrean langsung.'
    },
    goal_pass_mismatch: {
      title: 'Jenis halaman akhir belum sesuai tujuan',
      detail: 'Sesuaikan halaman akhir dengan jenis kampanye yang dipilih.'
    },
    goal_step_order: {
      title: 'Urutan halaman belum tepat',
      detail: 'Halaman tiket atau penutup sebaiknya muncul setelah tamu mengisi formulir.'
    },
    goal_missing_contact: {
      title: 'Formulir butuh kolom Email atau WhatsApp',
      detail: 'Tambahkan kolom Email atau nomor WhatsApp agar tiket dan notifikasi bisa dikirim ke tamu.'
    },
    goal_missing_ticket_pdf: {
      title: 'Halaman Tiket PDF belum ditambahkan',
      detail: 'Tambahkan halaman Tiket PDF agar tamu bisa mengunduh tiket resminya.'
    },
    unreachable_page: {
      title: 'Halaman belum terhubung dari mana pun',
      detail: 'Belum ada tombol atau pilihan yang mengarah ke halaman ini, sehingga tamu tidak bisa membukanya.'
    },
    empty_url: {
      title: 'Link tujuan masih kosong',
      detail: 'Tombol diatur untuk membuka link luar, tetapi alamat link-nya belum diisi.'
    },
    broken_target: {
      title: 'Tujuan tombol tidak ditemukan',
      detail: 'Tombol mengarah ke halaman yang sudah dihapus atau tidak tersedia. Pilih ulang halaman tujuan.'
    },
    self_loop: {
      title: 'Tombol kembali ke halaman yang sama',
      detail: 'Arahkan tombol ke halaman berikutnya agar tamu tidak terjebak di halaman ini.'
    },
    empty_form: {
      title: 'Formulir belum punya kolom isian',
      detail: 'Tambahkan minimal satu pertanyaan (misalnya Nama, Email, atau WhatsApp).'
    },
    form_all_optional: {
      title: 'Semua kolom formulir bersifat opsional',
      detail: 'Tandai minimal satu kolom sebagai wajib diisi agar tamu tidak mengirim formulir kosong.'
    },
    empty_choice: {
      title: 'Blok pilihan belum memiliki opsi',
      detail: 'Tambahkan minimal satu pilihan agar tamu bisa memilih.'
    },
    duplicate_dual_route: {
      title: 'Kedua tombol mengarah ke halaman yang sama',
      detail: 'Arahkan tombol kedua ke halaman berbeda jika ingin membuat dua jalur.'
    },
    epass_missing_guest_info: {
      title: 'Tiket QR belum punya formulir sebelumnya',
      detail: 'Tambahkan formulir pendaftaran sebelum halaman Tiket QR supaya nama dan kontak tamu tercatat.'
    },
    empty_media: {
      title: 'Gambar belum diunggah',
      detail: 'Unggah gambar atau pilih warna latar agar tampilannya tidak kosong.'
    },
    default_placeholder_text: {
      title: 'Masih ada teks contoh bawaan',
      detail: 'Ganti teks bawaan seperti “WRITE YOUR TEXT HERE” dengan teks acaramu.'
    },
    open_comments: {
      title: issue.title.replace(/(\d+) unresolved comments?/, '$1 komentar belum selesai'),
      detail: 'Periksa dan selesaikan catatan dari tim atau Admin sebelum tayang.'
    },
    draft_project_title: {
      title: 'Nama kampanye masih bawaan',
      detail: 'Beri nama kampanye yang jelas sebelum dibagikan atau diajukan untuk review.'
    },
    missing_public_slug: {
      title: 'Link publik perlu dirapikan',
      detail: 'Atur akhiran link yang rapi (mis. air-max-day-2026) untuk link events.707.co.id.'
    },
    missing_event_date: {
      title: 'Tanggal acara belum diatur',
      detail: 'Atur jadwal acara agar tiket tamu dan jadwal check-in menampilkan tanggal yang tepat.'
    }
  };

  const translated = byCode[issue.code];
  if (!translated) {
    return { ...issue, pageLabel, fixLabel };
  }
  return {
    ...issue,
    pageLabel,
    title: translated.title,
    detail: translated.detail,
    fixLabel
  };
}

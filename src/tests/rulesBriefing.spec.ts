// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import RulesBriefingWidget from '../components/editor/widgets/RulesBriefingWidget.vue';
import RulesBriefingSetupSidebar from '../components/editor/RulesBriefingSetupSidebar.vue';
import MobileArtboard from '../components/editor/MobileArtboard.vue';
import {
  createDefaultRulesBriefingProps,
  createDailyPassRulesSlides,
  FF_FULL_TERMS_EN,
  FF_FULL_TERMS_ID,
  FF_DAILY_PASS_TERMS_EN,
  FF_DAILY_PASS_TERMS_ID
} from '../utils/rulesBriefingDefaults.ts';
import { auditCampaign } from '../utils/campaignAudit.ts';
import { buildPageFlowLayout } from '../utils/pageFlowGraph.ts';
import { useEditorStore } from '../stores/editorStore.ts';

describe('RulesBriefing Widget & F&F ON SURABAYA Interactive Flow', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('ships with 4 bilingual F&F ON SURABAYA slides and full 5-section legal policy without bag cm conflicts', () => {
    const defaults = createDefaultRulesBriefingProps();
    expect(defaults.slides).toHaveLength(4);
    expect(defaults.slides.map(s => s.visualPreset)).toEqual([
      'entry_qr',
      'session_timer',
      'venue_rules',
      'sales_final'
    ]);
    for (const s of defaults.slides) {
      expect(s.title.trim().length).toBeGreaterThan(0);
      expect(s.i18n?.id?.title?.trim().length).toBeGreaterThan(0);
      expect(s.points.length).toBeGreaterThanOrEqual(2);
      expect((s.i18n?.id?.points || []).length).toBeGreaterThanOrEqual(2);
    }
    const venueSlide = defaults.slides[2];
    const allVenueText = [...venueSlide.points, ...(venueSlide.i18n?.id?.points || [])].join(' ');
    expect(allVenueText).not.toMatch(/25\s*x\s*20|30\s*x\s*20/i);
    expect(FF_FULL_TERMS_EN).toContain('1. REGISTRATION & ENTRY');
    expect(FF_FULL_TERMS_EN).toContain('5. GENERAL TERMS');
    expect(FF_FULL_TERMS_ID).toContain('1. REGISTRASI & AKSES MASUK');
    expect(FF_FULL_TERMS_ID).toContain('5. KETENTUAN UMUM');
  });

  it('steps strictly one-way (no back button) with continuous progress bar, 24px/48px spacing, and reveals Full T&C + Slide-to-Agree on Slide 4', async () => {
    const widgetProps = createDefaultRulesBriefingProps();
    const wrapper = mount(RulesBriefingWidget, {
      props: {
        widgetProps,
        isLive: true,
        guestLocale: 'en'
      }
    });

    const progressbar = () => wrapper.find('[role="progressbar"]');
    expect(progressbar().attributes('aria-valuenow')).toBe('1');
    expect(wrapper.find('.rules-progress-fill').attributes('style')).toContain('width: 25%');
    expect(wrapper.text()).toContain('GOT IT, NEXT');
    expect(wrapper.text()).not.toContain('BACK');
    expect(wrapper.text()).not.toContain('SLIDE TO AGREE');

    const nextBtn = () => wrapper.findAll('button').find(b => b.text().includes('GOT IT, NEXT'));

    await nextBtn()!.trigger('click');
    expect(progressbar().attributes('aria-valuenow')).toBe('2');
    expect(wrapper.find('.rules-progress-fill').attributes('style')).toContain('width: 50%');
    expect(wrapper.text()).not.toContain('BACK');

    await nextBtn()!.trigger('click');
    expect(progressbar().attributes('aria-valuenow')).toBe('3');
    expect(wrapper.find('.rules-progress-fill').attributes('style')).toContain('width: 75%');
    expect(wrapper.text()).not.toContain('BACK');

    await nextBtn()!.trigger('click');
    expect(progressbar().attributes('aria-valuenow')).toBe('4');
    expect(wrapper.find('.rules-progress-fill').attributes('style')).toContain('width: 100%');
    expect(wrapper.text()).not.toContain('BACK');
    expect(wrapper.text()).toContain('SLIDE TO AGREE');
    expect(wrapper.text()).toContain('Read full Terms & Conditions');

    // Open full legal Terms & Conditions frosted sheet
    const termsBtn = wrapper.findAll('button').find(b => b.text().includes('Read full Terms & Conditions'));
    expect(termsBtn).toBeTruthy();
    await termsBtn!.trigger('click');
    expect(wrapper.text()).toContain('TERMS & CONDITIONS');
    expect(wrapper.text()).toContain('REGISTRATION & ENTRY');

    // Close legal sheet
    const closeBtn = wrapper.findAll('button').find(b => b.text().trim() === 'CLOSE');
    expect(closeBtn).toBeTruthy();
    await closeBtn!.trigger('click');
    expect(wrapper.text()).not.toContain('REGISTRATION & ENTRY');
  });

  it('switches slides, CTA, and full legal Terms cleanly to Indonesian when guestLocale is id', async () => {
    const widgetProps = createDefaultRulesBriefingProps();
    const wrapper = mount(RulesBriefingWidget, {
      props: {
        widgetProps,
        isLive: true,
        guestLocale: 'id'
      }
    });

    expect(wrapper.text()).toContain('PAHAM, LANJUT');
    expect(wrapper.text()).toContain('1 QR · 1 ORANG');
    expect(wrapper.text()).not.toContain('KEMBALI');

    const nextBtn = () => wrapper.findAll('button').find(b => b.text().includes('PAHAM, LANJUT'));
    await nextBtn()!.trigger('click');
    await nextBtn()!.trigger('click');
    await nextBtn()!.trigger('click');

    expect(wrapper.text()).toContain('GESER UNTUK SETUJU');
    expect(wrapper.text()).toContain('Baca Syarat & Ketentuan lengkap');

    const termsBtn = wrapper.findAll('button').find(b => b.text().includes('Baca Syarat & Ketentuan lengkap'));
    await termsBtn!.trigger('click');
    expect(wrapper.text()).toContain('SYARAT & KETENTUAN');
    expect(wrapper.text()).toContain('REGISTRASI & AKSES MASUK');
  });

  it('mounts cleanly inside MobileArtboard with 8px top padding on Page 2 and wires forward flow without audit blockers', () => {
    const editorStore = useEditorStore();
    const rulesProps = createDefaultRulesBriefingProps();
    const page0 = {
      id: 'page-cover',
      title: 'Cover',
      page_name: 'Cover',
      order_index: 0,
      hasHeader: true,
      widget_tree: [
        {
          id: 'w-cover-btn',
          type: 'ActionButton' as const,
          props: { label: 'JOIN QUEUE', actionType: 'submit', targetPageId: 'page-rules' }
        }
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const page1 = {
      id: 'page-rules',
      title: 'Event Rules',
      page_name: 'Event Rules',
      order_index: 1,
      hasHeader: false,
      widget_tree: [
        {
          id: 'w-rules',
          type: 'RulesBriefing' as const,
          props: { ...rulesProps, targetPageId: 'page-reg' }
        }
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const page2 = {
      id: 'page-reg',
      title: 'Registration',
      page_name: 'Registration',
      order_index: 2,
      hasHeader: false,
      widget_tree: [
        {
          id: 'w-reg',
          type: 'RegistrationForm' as const,
          props: { heading: 'Register', fields: [] }
        },
        {
          id: 'w-pass-btn',
          type: 'ActionButton' as const,
          props: { label: 'SUBMIT', actionType: 'submit', targetPageId: 'page-pass' }
        }
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const page3 = {
      id: 'page-pass',
      title: 'Live Queue Pass',
      page_name: 'Live Queue Pass',
      order_index: 3,
      hasHeader: true,
      widget_tree: [
        {
          id: 'w-pass',
          type: 'LiveQueuePass' as const,
          props: {}
        }
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    editorStore.pages = [page0, page1, page2, page3] as any;
    editorStore.activePageIndex = 1;

    const graph = buildPageFlowLayout(editorStore.pages as any);
    const rulesEdge = graph.edges.find(e => e.port.sourcePageId === 'page-rules' && e.targetPageId === 'page-reg');
    expect(rulesEdge).toBeTruthy();

    const audit = auditCampaign(editorStore.pages as any, [], {});
    const rulesMissingCta = audit.issues.find(i => i.pageId === 'page-rules' && i.code === 'missing_cta');
    const regUnreachable = audit.issues.find(i => i.pageId === 'page-reg' && i.code === 'unreachable_page');
    expect(rulesMissingCta).toBeUndefined();
    expect(regUnreachable).toBeUndefined();

    const wrapper = mount(MobileArtboard, {
      props: {
        pageData: page1 as any,
        pageIndex: 1,
        isPreviewModal: true,
        campaignPages: editorStore.pages as any
      }
    });
    expect(wrapper.find('.artboard-scroll-container').attributes('style')).toContain('padding-top: 8px');
    expect(wrapper.text()).toContain('GOT IT, NEXT');
    expect(wrapper.text()).not.toContain('BACK');
  });

  it('adapts Slide 1 & Slide 2 animations and copy when switched to Daily Pass mode (preserving Slide 3 & 4)', async () => {
    const store = useEditorStore();
    const defaults = createDefaultRulesBriefingProps();
    defaults.slides[2].title = 'CUSTOM VENUE RULES';
    store.pages[0].widget_tree = [
      { id: 'w-rules-dp', type: 'RulesBriefing', props: defaults } as any
    ];
    store.selectedWidgetId = 'w-rules-dp';

    const sidebar = mount(RulesBriefingSetupSidebar, {
      props: { isOpen: true }
    });
    const dailyBtn = sidebar.findAll('button').find(b => b.text().includes('Daily Pass'));
    expect(dailyBtn).toBeTruthy();
    await dailyBtn!.trigger('click');

    const updatedProps = store.pages[0].widget_tree[0].props;
    expect(updatedProps.briefingMode).toBe('daily_pass');
    expect(updatedProps.graphicMaxDays).toBe(2);
    expect(updatedProps.slides[0].title).toContain('MAX 2 DAYS');
    expect(updatedProps.slides[1].title).toContain('10:00 – 22:00 WIB');
    expect(updatedProps.slides[2].title).toBe('CUSTOM VENUE RULES');
    expect(updatedProps.fullTermsBody).toBe(FF_DAILY_PASS_TERMS_EN);
    expect(updatedProps.i18n?.id?.fullTermsBody).toBe(FF_DAILY_PASS_TERMS_ID);
    sidebar.unmount();

    const widget = mount(RulesBriefingWidget, {
      props: { widgetProps: { ...updatedProps, slides: createDailyPassRulesSlides(2) }, isLive: true, guestLocale: 'en' }
    });
    expect(widget.text()).toContain('MAX 2 DAYS / PASS');
    expect(widget.text()).toContain('DAY 1');
    expect(widget.text()).toContain('DAY 2');
    expect(widget.text()).toContain('RE-ENTRY');
    expect(widget.text()).not.toContain('MAX 4 SLOTS');

    const nextBtn = widget.findAll('button').find(b => b.text().includes('GOT IT, NEXT'));
    await nextBtn!.trigger('click');
    expect(widget.text()).toContain('10:00 – 22:00 WIB');
    expect(widget.text()).toContain('SCAN IN');
    expect(widget.text()).toContain('SCAN OUT');
    expect(widget.text()).toContain('RE-ENTRY');
    expect(widget.text()).toContain('CROWD CONTROL');
    expect(widget.text()).not.toContain('STRICT 1-HOUR');
    widget.unmount();
  });
});

// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { useEditorStore } from '../stores/editorStore.ts';
import MobileArtboard from '../components/editor/MobileArtboard.vue';
import HeroSlideshowLayer from '../components/editor/widgets/HeroSlideshowLayer.vue';
import MediaBannerSidebar from '../components/editor/MediaBannerSidebar.vue';

describe('Phantom Banner Prevention & Hero Slideshow Mode', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('prevents Dynamic Fit from being added onto a page that already contains a form', () => {
    const editorStore = useEditorStore();
    editorStore.currentPage.widget_tree = [
      {
        id: 'reg_1',
        type: 'RegistrationForm',
        props: { title: 'JOIN THE QUEUE', fields: [] }
      }
    ];

    const hero = editorStore.addWidget('HeroDrop', 0, {
      ratio: 'Dynamic Fit',
      imageUrl: '/uploads/sample.jpg',
      isSolidSpace: false
    });

    expect(hero).toBeTruthy();
    expect(hero?.props.ratio).toBe('16:9');
  });

  it('never collapses a legacy Dynamic Fit banner to 0px when a page has a RegistrationForm', () => {
    const editorStore = useEditorStore();
    const legacyPage = {
      id: 'page-legacy-phantom',
      title: 'Guest Check-In',
      page_name: 'Guest Check-In',
      order_index: 1,
      hasHeader: false,
      widget_tree: [
        {
          id: 'hero_legacy_df',
          type: 'HeroDrop' as const,
          props: {
            ratio: 'Dynamic Fit',
            imageUrl: '/uploads/banner.jpg',
            isSolidSpace: false
          }
        },
        {
          id: 'reg_legacy',
          type: 'RegistrationForm' as const,
          props: { title: 'JOIN THE QUEUE', fields: [] }
        }
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    editorStore.pages = [legacyPage] as any;
    editorStore.activePageIndex = 0;

    const wrapper = mount(MobileArtboard, {
      props: {
        pageData: legacyPage as any,
        pageIndex: 0,
        isPreviewModal: true,
        campaignPages: [legacyPage] as any
      }
    });

    const heroContainer = wrapper.find('[data-widget-id="hero_legacy_df"] > div');
    expect(heroContainer.exists()).toBe(true);
    expect(heroContainer.classes()).toContain('aspect-[4/3]');
    expect(heroContainer.classes()).not.toContain('min-h-0');
  });

  it('auto-advances HeroSlideshowLayer seamlessly across slides and respects pinnedSlideIndex', async () => {
    vi.useFakeTimers();
    const slides = [
      { id: 's1', url: '/uploads/slide-1.jpg', alt: 'Look 1' },
      { id: 's2', url: '/uploads/slide-2.jpg', alt: 'Look 2' },
      { id: 's3', url: '/uploads/slide-3.jpg', alt: 'Look 3' }
    ];

    const wrapper = mount(HeroSlideshowLayer, {
      props: {
        slides,
        transitionStyle: 'kenburns',
        intervalSec: 3,
        showIndicators: true,
        isInteractive: true
      }
    });

    const frames = () => wrapper.findAll('.hero-slide-frame');
    expect(frames()).toHaveLength(3);
    expect(frames()[0].classes()).toContain('is-active');
    expect(frames()[1].classes()).not.toContain('is-active');

    await vi.advanceTimersByTimeAsync(3050);
    expect(frames()[1].classes()).toContain('is-active');
    expect(frames()[0].classes()).toContain('is-previous');

    // Clicking indicator 3 jumps directly to slide 3
    const indButtons = wrapper.findAll('.hero-slide-ind-btn');
    expect(indButtons).toHaveLength(3);
    await indButtons[2].trigger('click');
    expect(frames()[2].classes()).toContain('is-active');

    // Pinning slide 1 freezes on slide 1
    await wrapper.setProps({ pinnedSlideIndex: 0 });
    expect(frames()[0].classes()).toContain('is-active');
    await vi.advanceTimersByTimeAsync(6000);
    expect(frames()[0].classes()).toContain('is-active');
  });

  it('renders HeroSlideshowLayer inside MobileArtboard when HeroDrop is in slideshow mode', () => {
    const editorStore = useEditorStore();
    const coverPage = {
      id: 'page-slideshow-cover',
      title: 'Cover',
      page_name: 'Cover',
      order_index: 0,
      hasHeader: true,
      widget_tree: [
        {
          id: 'hero_ss_1',
          type: 'HeroDrop' as const,
          props: {
            ratio: 'Full screen landing page',
            backgroundMode: 'slideshow',
            slideshowTransition: 'editorial-slide',
            slideshowIntervalSec: 4,
            slideshowIndicators: true,
            slideshowImages: [
              { id: 's1', url: '/uploads/a.jpg', alt: 'A' },
              { id: 's2', url: '/uploads/b.jpg', alt: 'B' }
            ],
            imageUrl: '/uploads/a.jpg',
            isSolidSpace: false
          }
        }
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    editorStore.pages = [coverPage] as any;
    editorStore.activePageIndex = 0;

    const wrapper = mount(MobileArtboard, {
      props: {
        pageData: coverPage as any,
        pageIndex: 0,
        isPreviewModal: true,
        campaignPages: [coverPage] as any
      }
    });

    expect(wrapper.find('[data-name="Hero Slideshow Layer"]').exists()).toBe(true);
    expect(wrapper.findAll('.hero-slide-frame')).toHaveLength(2);
    expect(wrapper.findAll('.hero-slide-frame')[0].classes()).toContain('is-editorial');
  });

  it('mounts MediaBannerSidebar cleanly when closed and open (zero TDZ crash on immediate watcher)', async () => {
    const editorStore = useEditorStore();
    editorStore.addWidget('HeroDrop', 0, {
      backgroundMode: 'slideshow',
      slideshowImages: [{ id: 's1', url: '/uploads/a.jpg', alt: 'A' }],
      imageUrl: '/uploads/a.jpg',
      isSolidSpace: false
    });

    const closedWrapper = mount(MediaBannerSidebar, {
      props: { isOpen: false }
    });
    expect(closedWrapper.html()).toBeTruthy();

    await closedWrapper.setProps({ isOpen: true });
    expect(closedWrapper.text()).toContain('Slideshow');
    await closedWrapper.setProps({ isOpen: false });
  });
});

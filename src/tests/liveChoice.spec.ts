// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import MobileArtboard from '../components/editor/MobileArtboard.vue';
import ChoiceSetupSidebar from '../components/editor/ChoiceSetupSidebar.vue';
import { useEditorStore } from '../stores/editorStore.ts';

/** A published page: the widgets belong to the visitor's copy, not to the editor store. */
function livePage(required: boolean) {
  return {
    id: 'pg_live', brand_id: '1', brand_slug: 'fredperry', title: 'Claim', slug: 'claim', status: 'published',
    current_version: 1, created_at: '', updated_at: '', page_settings: { seoTitle: '', seoDescription: '', theme: 'x' },
    widget_tree: [
      {
        id: 'choice1', type: 'MultipleChoice',
        props: {
          variant: 'detailed-card', title: 'CLAIM YOUR TICKET', required, allowMultiple: false, selectedValues: [],
          options: [{ id: 'opt1', label: 'DNA NIGHT 2026', sublabel: '10 Oct 2026', description: 'Valid for one person only' }]
        }
      },
      { id: 'btn1', type: 'ActionButton', props: { label: 'CLAIM NOW', variant: 'black', actionType: 'submit', positionMode: 'in-flow' } }
    ]
  } as any;
}

describe('guests picking options on a published page', () => {
  beforeEach(() => setActivePinia(createPinia()));

  function mountLive(page: any) {
    return mount(MobileArtboard, {
      props: { page, pageIndex: 0, isSelected: false, isPreviewModal: true, isLivePage: true },
      global: { plugins: [createPinia()] }
    });
  }

  it('records the pick on the page the visitor is looking at', async () => {
    const page = livePage(true);
    const wrapper = mountLive(page);
    await flushPromises();

    await wrapper.findAll('span, p, div').find(el => el.text() === 'DNA NIGHT 2026')!.trigger('click');
    expect(page.widget_tree[0].props.selectedValues).toEqual(['opt1']);

    // Tapping it again unselects it
    await wrapper.findAll('span, p, div').find(el => el.text() === 'DNA NIGHT 2026')!.trigger('click');
    expect(page.widget_tree[0].props.selectedValues).toEqual([]);
  });

  it('lets the guest continue only once a required option is picked', async () => {
    const page = livePage(true);
    const wrapper = mountLive(page);
    await flushPromises();
    const next = () => wrapper.find('button');

    await next().trigger('click');
    expect(wrapper.emitted('next-page')).toBeUndefined(); // blocked: nothing picked

    await wrapper.findAll('span, p, div').find(el => el.text() === 'DNA NIGHT 2026')!.trigger('click');
    await next().trigger('click');
    expect(wrapper.emitted('next-page')).toHaveLength(1);
  });

  it('auto-disables past event date options on a live page while allowing today and future dates', async () => {
    const page = {
      id: 'pg_dates', brand_id: '1', brand_slug: 'general', title: 'Dates', slug: 'dates', status: 'published',
      current_version: 1, created_at: '', updated_at: '', page_settings: { seoTitle: '', seoDescription: '', theme: 'x' },
      widget_tree: [
        {
          id: 'choice_dates', type: 'MultipleChoice',
          props: {
            variant: 'simple-row',
            title: 'SELECT ARRIVAL DATES',
            allowMultiple: true,
            maxSelections: 2,
            optionsSource: 'event_dates',
            hidePastDateOptions: true,
            selectedValues: [],
            options: [
              { id: 'opt_date_2020-01-01', label: 'Wed, 1 Jan 2020', dateIso: '2020-01-01' },
              { id: 'opt_date_2030-12-25', label: 'Wed, 25 Dec 2030', dateIso: '2030-12-25' }
            ]
          }
        }
      ]
    } as any;

    const wrapper = mountLive(page);
    await flushPromises();

    // Past date click is ignored
    await wrapper.findAll('span, p, div').find(el => el.text() === 'Wed, 1 Jan 2020')!.trigger('click');
    expect(page.widget_tree[0].props.selectedValues).toEqual([]);

    // Future date click succeeds
    await wrapper.findAll('span, p, div').find(el => el.text() === 'Wed, 25 Dec 2030')!.trigger('click');
    expect(page.widget_tree[0].props.selectedValues).toEqual(['opt_date_2030-12-25']);
  });

  it('auto-populates MultipleChoice options from Project Settings event dates in ChoiceSetupSidebar', async () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const store = useEditorStore();
    store.pages[0].page_settings = {
      ...store.pages[0].page_settings,
      eventConfig: {
        eventType: 'daily_rolling',
        startDate: '2030-12-24',
        endDate: '2030-12-26'
      }
    } as any;
    store.pages[0].widget_tree = [
      {
        id: 'mc_sync_1',
        type: 'MultipleChoice',
        props: {
          variant: 'simple-row',
          title: 'SELECT ARRIVAL DATES',
          allowMultiple: true,
          selectedValues: [],
          options: [{ id: 'o1', label: 'S' }]
        }
      } as any
    ];
    store.selectedWidgetId = 'mc_sync_1';

    const wrapper = mount(ChoiceSetupSidebar, {
      props: { isOpen: true },
      global: { plugins: [pinia] }
    });
    await flushPromises();

    const eventDatesBtn = wrapper.findAll('button').find(b => b.text().includes('Event Dates'));
    expect(eventDatesBtn).toBeTruthy();
    await eventDatesBtn!.trigger('click');
    await flushPromises();

    const updated = store.pages[0].widget_tree[0].props;
    expect(updated.optionsSource).toBe('event_dates');
    expect(updated.options.map((o: any) => o.dateIso)).toEqual(['2030-12-24', '2030-12-25', '2030-12-26']);
    expect(updated.options[0].label).toBe('Tue, 24 Dec 2030');
    wrapper.unmount();
  });
});

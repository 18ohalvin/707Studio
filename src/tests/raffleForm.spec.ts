// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { mount } from '@vue/test-utils';
import { useEditorStore } from '../stores/editorStore.ts';
import { stripTextAnswers } from '../components/editor/guestAnswers.ts';
import FormSetupSidebar from '../components/editor/FormSetupSidebar.vue';

describe('RaffleForm — Revamped 707 Raffle Entry & Compact Setup Menu', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('adds a RaffleForm with clean defaults, size picker enabled, contact fields, and opens FormSetupSidebar', () => {
    const store = useEditorStore();
    const added = store.addWidget('RaffleForm');

    expect(added).toBeTruthy();
    expect(added?.type).toBe('RaffleForm');
    expect(added?.props.title).toBe('ENTER RAFFLE');
    expect(added?.props.showSizePicker).toBe(true);
    expect(added?.props.sizeSystem).toBe('US Mens');
    expect(Array.isArray(added?.props.sizes)).toBe(true);
    expect(added?.props.sizes.length).toBeGreaterThan(0);
    expect(Array.isArray(added?.props.fields)).toBe(true);
    expect(added?.props.fields.length).toBe(3);
    expect(store.isFormSidebarOpen).toBe(true);
  });

  it('clears guest answers including selectedSize and sizeError via stripTextAnswers', () => {
    const pages = [
      {
        widget_tree: [
          {
            id: 'rf1',
            type: 'RaffleForm',
            props: {
              selectedSize: '9.5',
              sizeError: 'Please choose an option',
              fields: [
                { id: 'f1', name: 'Full Name', value: 'Alvin', errorMessage: 'err' },
                { id: 'f2', name: 'Email', value: 'alvin@707.co.id' }
              ]
            }
          }
        ]
      }
    ];

    stripTextAnswers(pages);
    const props = pages[0].widget_tree[0].props;
    expect(props.selectedSize).toBeUndefined();
    expect(props.sizeError).toBeUndefined();
    expect(props.fields[0].value).toBe('');
    expect(props.fields[0].errorMessage).toBeUndefined();
    expect(props.fields[1].value).toBe('');
  });

  it('opens compact Raffle Setup sidebar with size toggle, quick presets, and add/remove options', async () => {
    const store = useEditorStore();
    const added = store.addWidget('RaffleForm')!;
    store.selectWidget(added.id);

    const wrapper = mount(FormSetupSidebar, {
      props: { isOpen: true }
    });

    expect(wrapper.text()).toContain('Raffle Setup');
    expect(wrapper.text()).toContain('Size / Option Picker');
    expect(wrapper.text()).toContain('Guest Details');

    // Switch preset to Apparel (1 tap)
    const apparelBtn = wrapper.findAll('button').find(b => b.text().trim() === 'Apparel');
    expect(apparelBtn).toBeTruthy();
    await apparelBtn!.trigger('click');
    expect(added.props.sizeSystem).toBe('Apparel');
    expect(added.props.sizes).toEqual(['XS', 'S', 'M', 'L', 'XL', 'XXL']);

    // Add custom options via comma-separated input
    const addInput = wrapper.find('input[placeholder*="Add size"]');
    await addInput.setValue('XXXL, One Size');
    await addInput.trigger('keydown.enter');
    expect(added.props.sizes).toContain('XXXL');
    expect(added.props.sizes).toContain('One Size');

    // Toggle size picker OFF for non-size giveaway raffles
    const switchBtn = wrapper.find('button[role="switch"]');
    await switchBtn.trigger('click');
    expect(added.props.showSizePicker).toBe(false);
  });
});

import { describe, it, expect } from 'vitest';
import {
  extractCampaignCopyItems,
  hashCopyItems,
  buildCopyFixPatch
} from '../utils/copyReview.ts';
import type { ActivationPage } from '../types/editor.ts';

function makePage(id: string, name: string, widgets: any[], kind?: 'ticket' | 'email'): ActivationPage {
  return {
    id,
    brand_id: '1',
    brand_slug: 'atmos',
    title: name,
    page_name: name,
    slug: id,
    description: '',
    status: 'draft',
    current_version: 1,
    kind,
    widget_tree: widgets,
    page_settings: { seoTitle: name, seoDescription: '', theme: 'the-707-standard' },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
}

describe('copyReview — Token-Lean Copy Extractor & Safe Patch Builder', () => {
  it('extracts only visible guest-facing copy and skips companion pages, URLs, emails, and placeholders', () => {
    const pages: ActivationPage[] = [
      makePage('p1', 'Cover', [
        {
          id: 'w-hero',
          type: 'HeroDrop',
          props: {
            headline: 'TWENTY SOMETHING',
            subtitle: 'RSVP now to join our night',
            imageUrl: 'data:image/png;base64,HUGE_IMAGE_DATA_NEVER_SENT',
            isCtaEnabled: true,
            buttonText: 'RSVP NOW'
          }
        },
        {
          id: 'w-hidden',
          type: 'TextBanner',
          isHidden: true,
          props: { text: 'HIDDEN DRAFT TEXT' }
        }
      ]),
      makePage('p2', 'Invite Check', [
        {
          id: 'w-ver',
          type: 'AccessVerification',
          props: {
            title: 'ENTER YIO',
            subtitle: 'Enter your registered WhatsApp number.',
            buttonLabel: 'VERIFY & CONTINUE',
            whyWeNeedThisLabel: 'Kenapa ini diperlukan'
          }
        }
      ]),
      makePage('p3', 'Registration', [
        {
          id: 'w-form',
          type: 'RegistrationForm',
          props: {
            title: 'GUEST REGISTRATION',
            fields: [
              { id: 'f1', name: 'Full Name', type: 'text', required: true },
              { id: 'f2', name: 'Email Address', type: 'email', required: true }
            ]
          }
        }
      ]),
      makePage('p_ticket', 'Ticket PDF', [
        { id: 'w-t', type: 'TextBanner', props: { text: 'COMPANION TEXT' } }
      ], 'ticket')
    ];

    const items = extractCampaignCopyItems(pages);
    const texts = items.map(it => it.text);

    expect(texts).toContain('TWENTY SOMETHING');
    expect(texts).toContain('ENTER YIO');
    expect(texts).toContain('Kenapa ini diperlukan');
    expect(texts).toContain('Full Name');
    // Skips hidden widget, companion pages, and image data
    expect(texts).not.toContain('HIDDEN DRAFT TEXT');
    expect(texts).not.toContain('COMPANION TEXT');
    expect(JSON.stringify(items)).not.toContain('HUGE_IMAGE_DATA');

    // Hash stays identical for unchanged copy and changes when text is edited
    const h1 = hashCopyItems(items);
    const h2 = hashCopyItems(extractCampaignCopyItems(pages));
    expect(h1).toBe(h2);

    pages[1].widget_tree[0].props.title = 'ENTER YOUR NUMBER';
    const h3 = hashCopyItems(extractCampaignCopyItems(pages));
    expect(h3).not.toBe(h1);
  });

  it('builds safe patches for flat props, sync keys, nested form fields, and choice options', () => {
    const textWidget: any = { id: 't1', type: 'TextBanner', props: { text: 'OLD', content: 'OLD' } };
    const textPatch = buildCopyFixPatch(
      textWidget,
      {
        index: 0,
        pageId: 'p1',
        pageIndex: 0,
        pageName: 'Cover',
        pageRole: 'Event Cover / Entry',
        widgetId: 't1',
        widgetType: 'TextBanner',
        propPath: 'text',
        syncKeys: ['content'],
        kind: 'heading',
        label: 'Text',
        text: 'OLD'
      },
      'NEW HEADLINE'
    );
    expect(textPatch).toEqual({ text: 'NEW HEADLINE', content: 'NEW HEADLINE' });

    const formWidget: any = {
      id: 'f1',
      type: 'RegistrationForm',
      props: {
        fields: [
          { id: 'a', name: 'Nama Lengkap', placeholder: 'Nama Lengkap*', type: 'text', required: true }
        ]
      }
    };
    const fieldPatch = buildCopyFixPatch(
      formWidget,
      {
        index: 1,
        pageId: 'p2',
        pageIndex: 1,
        pageName: 'Form',
        pageRole: 'Guest Registration Form',
        widgetId: 'f1',
        widgetType: 'RegistrationForm',
        propPath: 'fields.0.name',
        kind: 'field',
        label: 'Field 1',
        text: 'Nama Lengkap'
      },
      'Full Name'
    );
    expect(fieldPatch?.fields[0].name).toBe('Full Name');
    expect(fieldPatch?.fields[0].placeholder).toBe('Full Name*');
  });

  it('extracts and patches hidden linked pop-up modals across buttons, choices, hero, and E-Pass notices', () => {
    const pages: ActivationPage[] = [
      makePage('p1', 'Entry', [
        {
          id: 'btn-1',
          type: 'ActionButton',
          props: {
            label: 'CONTINUE',
            layoutMode: 'dual',
            secondaryLabel: 'TERMS',
            actionType: 'modal',
            modalProps: {
              title: 'BEFORE YOU CONTNUE',
              subtitle: 'Check your invtation details.',
              buttonText: 'PROCEED',
              buttonLayout: 'dual',
              secondaryButtonText: 'CANCEL'
            },
            secondaryActionType: 'modal',
            secondaryModalProps: {
              title: 'EVENT RULEZ',
              subtitle: 'No reselling passes.',
              buttonText: 'GOT IT'
            }
          }
        },
        {
          id: 'choice-1',
          type: 'MultipleChoice',
          props: {
            title: 'PICK SESSION',
            options: [
              {
                id: 'opt-a',
                label: 'VIP LOUNGE',
                routeAction: 'modal',
                routeModalProps: {
                  title: 'VIP ACCESS NOTE',
                  subtitle: 'Bring your ID card.',
                  buttonText: 'UNDERSTOOD'
                }
              }
            ]
          }
        }
      ])
    ];

    const items = extractCampaignCopyItems(pages);
    const texts = items.map(it => it.text);
    expect(texts).toContain('BEFORE YOU CONTNUE');
    expect(texts).toContain('PROCEED');
    expect(texts).toContain('CANCEL');
    expect(texts).toContain('EVENT RULEZ');
    expect(texts).toContain('VIP ACCESS NOTE');
    expect(texts).toContain('UNDERSTOOD');

    const secItem = items.find(it => it.text === 'EVENT RULEZ')!;
    const secPatch = buildCopyFixPatch(pages[0].widget_tree[0], secItem, 'EVENT RULES');
    expect(secPatch?.secondaryModalProps?.title).toBe('EVENT RULES');

    const choiceModalItem = items.find(it => it.text === 'VIP ACCESS NOTE')!;
    const choicePatch = buildCopyFixPatch(pages[0].widget_tree[1], choiceModalItem, 'VIP ACCESS DETAILS');
    expect(choicePatch?.options?.[0]?.routeModalProps?.title).toBe('VIP ACCESS DETAILS');
  });

  it('syncs all button label aliases when applying GuestEPass CTA refinements', () => {
    const pages: ActivationPage[] = [
      makePage('p3', 'Pass & Confirmation', [
        {
          id: 'pass1',
          type: 'GuestEPass',
          props: {
            heading: 'CONFIRMED.\nYOUR PASS IS READY.',
            buttonText: 'DOWNLOAD E-PASS',
            ctaLabel: 'DOWNLOAD E-PASS',
            isCtaEnabled: true
          }
        }
      ])
    ];

    const items = extractCampaignCopyItems(pages);
    const btnItem = items.find(it => it.text === 'DOWNLOAD E-PASS')!;
    expect(btnItem).toBeTruthy();

    const patch = buildCopyFixPatch(pages[0].widget_tree[0], btnItem, 'DOWNLOAD PASS');
    expect(patch).toEqual({
      buttonText: 'DOWNLOAD PASS',
      ctaLabel: 'DOWNLOAD PASS',
      buttonLabel: 'DOWNLOAD PASS',
      label: 'DOWNLOAD PASS'
    });
  });
});

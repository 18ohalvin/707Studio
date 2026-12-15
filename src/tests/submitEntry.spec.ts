import { describe, it, expect, vi } from 'vitest';
import {
  postEntry,
  createEntryKeyring,
  RETRY_DELAYS_MS,
  hasRealFormAnswers,
  resolveGuestPassPageIndex,
  shouldSubmitAfterNavigation,
} from '../services/submitEntry.ts';

const payload = { page_id: 'proj-1', submission_type: 'raffle', form_data: { fullName: 'Rian', email: 'rian@atmos.co' } };
const ok = (code = '061026-1136-ABCD') =>
  new Response(JSON.stringify({ success: true, data: { ticket_code: code, form_data: { fullName: 'Rian' } } }), { status: 201 });
const status = (code: number, body: object = {}) => new Response(JSON.stringify({ success: false, ...body }), { status: code });
const noWait = async () => {};

describe('sending a guest registration', () => {
  it('returns the entry on the first try', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(ok());
    const out = await postEntry(payload, 'key-aaaaaaaa', { fetchImpl: fetchImpl as any, sleep: noWait });
    expect(out).toMatchObject({ ok: true, duplicate: false });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('rides out a database restart: 503s are retried, with the same key every time', async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(status(503, { retryable: true }))
      .mockResolvedValueOnce(status(503, { retryable: true }))
      .mockResolvedValueOnce(ok());
    const retries: number[] = [];
    const out = await postEntry(payload, 'key-bbbbbbbb', { fetchImpl: fetchImpl as any, sleep: noWait, onRetry: n => retries.push(n) });
    expect(out.ok).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect(retries).toEqual([1, 2]);
    const keys = fetchImpl.mock.calls.map(call => JSON.parse(call[1].body).client_key);
    expect(new Set(keys)).toEqual(new Set(['key-bbbbbbbb']));
  });

  it('retries a dropped connection too', async () => {
    const fetchImpl = vi.fn().mockRejectedValueOnce(new TypeError('Failed to fetch')).mockResolvedValueOnce(ok());
    const out = await postEntry(payload, 'key-cccccccc', { fetchImpl: fetchImpl as any, sleep: noWait });
    expect(out.ok).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it('retries a server error, which may be a connection that dropped mid-query', async () => {
    const fetchImpl = vi.fn().mockResolvedValueOnce(status(500, { error: 'boom' })).mockResolvedValueOnce(ok());
    expect((await postEntry(payload, 'key-dddddddd', { fetchImpl: fetchImpl as any, sleep: noWait })).ok).toBe(true);
  });

  it('does not retry an entry the server refused', async () => {
    for (const code of [400, 404, 413]) {
      const fetchImpl = vi.fn().mockResolvedValue(status(code, { error: 'Full name and email are required.' }));
      const out = await postEntry(payload, 'key-eeeeeeee', { fetchImpl: fetchImpl as any, sleep: noWait });
      expect(out).toEqual({ ok: false, message: 'Full name and email are required.', retryable: false });
      expect(fetchImpl).toHaveBeenCalledTimes(1);
    }
  });

  it('gives up after the last retry and says it can be tried again', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(status(503, { error: 'The guest database is not reachable right now.' }));
    const out = await postEntry(payload, 'key-ffffffff', { fetchImpl: fetchImpl as any, sleep: noWait });
    expect(out).toMatchObject({ ok: false, retryable: true });
    expect(fetchImpl).toHaveBeenCalledTimes(RETRY_DELAYS_MS.length + 1);
  });

  it('waits longer between each retry', async () => {
    const waits: number[] = [];
    const fetchImpl = vi.fn().mockResolvedValue(status(503));
    await postEntry(payload, 'key-gggggggg', { fetchImpl: fetchImpl as any, sleep: async ms => { waits.push(ms); } });
    expect(waits).toEqual(RETRY_DELAYS_MS);
    expect([...waits].sort((a, b) => a - b)).toEqual(waits);
  });

  it('reports a repeat registration as such', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true, duplicate: true, data: { ticket_code: 'X' } }), { status: 200 }));
    expect(await postEntry(payload, 'key-hhhhhhhh', { fetchImpl: fetchImpl as any, sleep: noWait })).toMatchObject({ ok: true, duplicate: true });
  });
});

describe('the key of a registration', () => {
  it('stays the same for the same answers and changes when they do', () => {
    let n = 0;
    const keyring = createEntryKeyring(() => `key-${++n}-xxxxxxxx`);
    const a = keyring.keyFor({ fullName: 'Rian', email: 'a@x.co' });
    expect(keyring.keyFor({ fullName: 'Rian', email: 'a@x.co' })).toBe(a); // a retry / second tap
    const b = keyring.keyFor({ fullName: 'Rian', email: 'b@x.co' });       // corrected the email
    expect(b).not.toBe(a);
    expect(keyring.keyFor({ fullName: 'Rian', email: 'b@x.co' })).toBe(b);
  });

  it('starts over for a new visit', () => {
    let n = 0;
    const keyring = createEntryKeyring(() => `key-${++n}-xxxxxxxx`);
    const first = keyring.keyFor({ fullName: 'A' });
    keyring.reset();
    expect(keyring.keyFor({ fullName: 'A' })).not.toBe(first);
  });

  it('produces keys the server accepts', async () => {
    const { newClientKey } = await import('../services/submitEntry.ts');
    const { clientKeyOf } = await import('../../server/src/submissionHelpers.ts');
    expect(clientKeyOf(newClientKey())).not.toBeNull();
  });
});

describe('funnel navigation submission triggers', () => {
  const heroPage = { widget_tree: [{ type: 'HeroBanner' }, { type: 'ActionButton' }] };
  const branchYesNoPage = { widget_tree: [{ type: 'HeroBanner' }, { type: 'ActionButton' }, { type: 'ActionButton' }] };
  const formPage = { widget_tree: [{ type: 'RegistrationForm' }, { type: 'ActionButton' }] };
  const thankYouPage = { widget_tree: [{ type: 'HeroBanner' }, { type: 'TextBlock' }, { type: 'ActionButton' }] };
  const passPage = { widget_tree: [{ type: 'GuestEPass' }] };

  it('ignores auto-populated session metadata and _field_map when detecting real answers', () => {
    expect(hasRealFormAnswers({})).toBe(false);
    expect(hasRealFormAnswers({
      _field_map: { 'fi:1': 'Name' },
      event_date: '28 November 2026',
      event_iso_date: '2026-11-28',
      'Access Valid For': [{ id: 'single_day', label: 'Single Day Admission' }],
    })).toBe(false);

    expect(hasRealFormAnswers({
      'Access Valid For': [{ id: 's1', label: 'Morning Session 10:00' }],
    })).toBe(true);

    expect(hasRealFormAnswers({
      'Full Name': 'Rian Pratama',
      'E-Mail': 'rian@example.com',
    })).toBe(true);
  });

  it('does not submit on Hero -> Yes/No Hero steps before form fields are filled', () => {
    const emptyCollected = {
      _field_map: {},
      'Access Valid For': [{ id: 'single_day', label: 'Single Day Admission' }],
    };
    expect(shouldSubmitAfterNavigation({
      targetPage: branchYesNoPage,
      targetIdx: 1,
      totalPages: 5,
      answers: emptyCollected,
    })).toBe(false);
  });

  it('submits immediately when a branched funnel advances from a form onto a non-last Thank You page without an e-pass', () => {
    // Funnel: [0: Hero, 1: Yes/No, 2: Form, 3: Thank You (YES branch), 4: Rejected (NO branch)]
    expect(shouldSubmitAfterNavigation({
      targetPage: thankYouPage,
      targetIdx: 3,
      totalPages: 5,
      answers: { 'Full Name': 'Rian', 'E-Mail': 'rian@example.com' },
    })).toBe(true);
  });

  it('waits to submit until the final form step in multi-step form funnels, or on e-pass entry', () => {
    expect(shouldSubmitAfterNavigation({
      targetPage: formPage,
      targetIdx: 2,
      totalPages: 5,
      answers: { 'Full Name': 'Rian' },
    })).toBe(false);

    expect(shouldSubmitAfterNavigation({
      targetPage: passPage,
      targetIdx: 2,
      totalPages: 5,
      answers: {},
    })).toBe(true);

    expect(shouldSubmitAfterNavigation({
      targetPage: heroPage,
      targetIdx: 4,
      totalPages: 5,
      answers: { 'Full Name': 'Rian' },
    })).toBe(true);
  });
});

describe('entries survive the guest leaving the page', () => {
  it('sends normal-size entries with keepalive so an outbound tap or closed tab does not cancel them', async () => {
    const calls: any[] = [];
    const fetchImpl = (async (_url: string, init: any) => {
      calls.push(init);
      return { ok: true, status: 201, json: async () => ({ success: true, data: { ticket_code: 'abc' } }) };
    }) as any;
    const out = await postEntry({ page_id: 'p', submission_type: 'raffle', form_data: { fullName: 'A', email: 'a@b.co' } }, 'key-12345678', { fetchImpl, delays: [] });
    expect(out.ok).toBe(true);
    expect(calls[0].keepalive).toBe(true);
  });

  it('drops keepalive for bodies over the browser 64 KB cap instead of failing', async () => {
    const calls: any[] = [];
    const fetchImpl = (async (_url: string, init: any) => {
      calls.push(init);
      return { ok: true, status: 201, json: async () => ({ success: true, data: { ticket_code: 'abc' } }) };
    }) as any;
    await postEntry({ page_id: 'p', submission_type: 'raffle', form_data: { big: 'x'.repeat(70_000) } }, 'key-12345678', { fetchImpl, delays: [] });
    expect(calls[0].keepalive).toBe(false);
  });
});

describe('multi-branch pass hydration (Engraving Live Queue vs Charm E-Pass)', () => {
  const branchedPages = [
    { id: 'p_landing', widget_tree: [{ type: 'HeroDrop' }] },
    { id: 'p_charm_pass', widget_tree: [{ type: 'GuestEPass', props: { passMode: 'ticket' } }] },
    { id: 'p_engraving_queue', widget_tree: [{ type: 'LiveQueuePass', props: { passMode: 'queue' } }] },
    { id: 'p_ticket', kind: 'ticket', widget_tree: [{ type: 'TicketField' }] }
  ];

  it('routes explicit queue and ticket submissions to their exact branch pass page', () => {
    expect(resolveGuestPassPageIndex(branchedPages, { _pass_page_id: 'p_engraving_queue', _pass_mode: 'queue' })).toBe(2);
    expect(resolveGuestPassPageIndex(branchedPages, { _pass_page_id: 'p_charm_pass', _pass_mode: 'ticket' })).toBe(1);
    expect(resolveGuestPassPageIndex(branchedPages, {}, { submission_type: 'queue' })).toBe(2);
    expect(resolveGuestPassPageIndex(branchedPages, {}, { submission_type: 'pass' })).toBe(1);
  });

  it('routes legacy rows without _pass_page_id using Engraving Order / queue progression vs standard Charm E-Pass', () => {
    expect(
      resolveGuestPassPageIndex(branchedPages, {
        'Engraving Order': [{ id: '1', text: 'RAISSA', fontId: 'font-1', fontName: 'Classic Sans' }]
      })
    ).toBe(2);
    expect(resolveGuestPassPageIndex(branchedPages, {}, { queue_status: 'engraving' })).toBe(2);
    expect(resolveGuestPassPageIndex(branchedPages, { fullName: 'Viani G' }, { submission_type: 'raffle', queue_status: 'waiting' })).toBe(1);
  });
});

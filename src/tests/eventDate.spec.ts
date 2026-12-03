import { describe, it, expect } from 'vitest';
import {
  resolveCampaignEventConfig,
  resolveEventSession,
  reconcileLivePassSessions,
  formatEventConfigDateLabel,
  isStaleEventDatePlaceholder
} from '../utils/eventDate.ts';

describe('eventDate utilities', () => {
  it('detects legacy hardcoded placeholder dates', () => {
    expect(isStaleEventDatePlaceholder('16 October 2026')).toBe(true);
    expect(isStaleEventDatePlaceholder('16-18 October 2026')).toBe(true);
    expect(isStaleEventDatePlaceholder('24 Oct 2026')).toBe(true);
    expect(isStaleEventDatePlaceholder('18 December 2026')).toBe(false);
    expect(isStaleEventDatePlaceholder('')).toBe(false);
  });

  it('prefers real configured dates over empty or stale placeholders across pages', () => {
    const pages = [
      { page_settings: { seoTitle: '', seoDescription: '', theme: 'the-707-standard' as const, eventConfig: { eventType: 'single' as const, eventDate: '16 October 2026' } } },
      { page_settings: { seoTitle: '', seoDescription: '', theme: 'the-707-standard' as const, eventConfig: { eventType: 'single' as const, eventDate: '18 December 2026' } } }
    ];
    const resolved = resolveCampaignEventConfig(pages);
    expect(resolved?.eventDate).toBe('18 December 2026');
  });

  it('resolves single-day, multi-day, and daily-rolling sessions accurately', () => {
    const now = new Date(2026, 11, 3); // 3 December 2026

    const single = resolveEventSession({
      eventConfig: { eventType: 'single', eventDate: '18 December 2026' },
      passWidget: { props: { eventDate: '16 October 2026' } },
      isLiveSubmission: true,
      now
    });
    expect(single.label).toBe('Single Day Admission');
    expect(single.sublabel).toBe('18 December 2026');

    const multi = resolveEventSession({
      eventConfig: { eventType: 'multiday', eventDate: '', startDate: '18 December 2026', endDate: '20 December 2026' },
      passWidget: { props: {} },
      isLiveSubmission: true,
      now
    });
    expect(multi.label).toBe('Multi-Day Admission');
    expect(multi.sublabel).toBe('18 December 2026 – 20 December 2026');

    const rollingLive = resolveEventSession({
      eventConfig: { eventType: 'daily_rolling', eventDate: '', startDate: '18 December 2026', endDate: '20 December 2026' },
      passWidget: { props: {} },
      isLiveSubmission: true,
      now
    });
    expect(rollingLive.label).toBe('Daily Rolling Pass');
    expect(rollingLive.sublabel).toBe('3 December 2026');

    const rollingPreview = resolveEventSession({
      eventConfig: { eventType: 'daily_rolling', eventDate: '', startDate: '18 December 2026', endDate: '20 December 2026' },
      passWidget: { props: {} },
      isLiveSubmission: false,
      now
    });
    expect(rollingPreview.sublabel).toBe('18 December 2026 – 20 December 2026');
  });

  it('heals previously poisoned 16 October 2026 live pass sessions with the real campaign event date', () => {
    const campaignSession = resolveEventSession({
      eventConfig: { eventType: 'single', eventDate: '18 December 2026' },
      isLiveSubmission: true
    });
    const healed = reconcileLivePassSessions(
      [{ id: 'single_day', label: 'Single Day Admission', sublabel: '16 October 2026' }],
      campaignSession,
      false
    );
    expect(healed).toHaveLength(1);
    expect(healed[0].sublabel).toBe('18 December 2026');
  });

  it('preserves genuine MultipleChoice guest selections untouched', () => {
    const campaignSession = resolveEventSession({
      eventConfig: { eventType: 'single', eventDate: '18 December 2026' },
      isLiveSubmission: true
    });
    const kept = reconcileLivePassSessions(
      [{ id: 'opt_vip', label: 'VIP Evening Session', sublabel: '19:00 – 22:00' }],
      campaignSession,
      true
    );
    expect(kept).toHaveLength(1);
    expect(kept[0].label).toBe('VIP Evening Session');
    expect(kept[0].sublabel).toBe('19:00 – 22:00');
  });

  it('formats event config date labels for Campaign Settings -> E-Pass sync', () => {
    expect(formatEventConfigDateLabel({ eventType: 'single', eventDate: '18 December 2026' })).toBe('18 December 2026');
    expect(formatEventConfigDateLabel({ eventType: 'multiday', startDate: '18 Dec 2026', endDate: '20 Dec 2026' })).toBe('18 Dec 2026 – 20 Dec 2026');
  });
});

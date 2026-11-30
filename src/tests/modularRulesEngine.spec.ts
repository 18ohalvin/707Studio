import { describe, it, expect } from 'vitest';
import {
  DEFAULT_CAMPAIGN_RULES,
  mergeCampaignRules,
  evaluateRegistrationWindow,
  evaluateAccessGate,
  evaluateDoorHours,
  isReminderDue
} from '../../server/src/queueHelpers.ts';
import { mergeFrontendCampaignRules } from '../components/hub/hubUtils.ts';

describe('Modular Campaign Rules Engine', () => {
  describe('mergeCampaignRules & legacy compatibility', () => {
    it('keeps live venue headcount cap OFF by default so non-queue events are never silently capped at 50', () => {
      const merged = mergeCampaignRules();
      expect(merged.door.venueCapEnabled).toBe(false);
      expect(merged.door.maxInside).toBe(50);
    });

    it('hydrates legacy requireApproval, maxCapacity, notifyThreshold, and skippedTolerance', () => {
      const merged = mergeCampaignRules(undefined, DEFAULT_CAMPAIGN_RULES, {
        requireApproval: true,
        maxCapacity: 120,
        notifyThreshold: 8,
        skippedTolerance: 3
      });
      expect(merged.approval.enabled).toBe(true);
      expect(merged.door.maxInside).toBe(120);
      expect(merged.queue.notifyThreshold).toBe(8);
      expect(merged.queue.skippedTolerance).toBe(3);
    });

    it('lets explicit rules override legacy values and preserves nested triggers', () => {
      const merged = mergeCampaignRules(
        {
          approval: { enabled: false, dispatchMode: 'auto', sendDeclinedEmail: true },
          notifications: {
            triggers: {
              ...DEFAULT_CAMPAIGN_RULES.notifications.triggers,
              declined: { enabled: true, email: true, wa: false }
            },
            reminder: {
              ...DEFAULT_CAMPAIGN_RULES.notifications.reminder,
              enabled: true,
              hoursBefore: 12
            }
          }
        },
        DEFAULT_CAMPAIGN_RULES,
        { requireApproval: true }
      );
      expect(merged.approval.enabled).toBe(false);
      expect(merged.approval.dispatchMode).toBe('auto');
      expect(merged.approval.sendDeclinedEmail).toBe(true);
      expect(merged.notifications.triggers.declined.enabled).toBe(true);
      expect(merged.notifications.reminder.enabled).toBe(true);
      expect(merged.notifications.reminder.hoursBefore).toBe(12);
    });

    it('keeps frontend mergeFrontendCampaignRules in sync with legacy flags', () => {
      const fe = mergeFrontendCampaignRules(undefined, {
        requireApproval: true,
        maxCapacity: 75,
        notifyThreshold: 6,
        skippedTolerance: 4,
        hasLiveQueue: true
      });
      expect(fe.approval.enabled).toBe(true);
      expect(fe.door.venueCapEnabled).toBe(false);
      expect(fe.door.maxInside).toBe(75);
      expect(fe.queue.enabled).toBe(true);
      expect(fe.queue.notifyThreshold).toBe(6);
      expect(fe.queue.skippedTolerance).toBe(4);
    });
  });

  describe('evaluateRegistrationWindow', () => {
    const openIso = '2026-12-01T10:00:00.000Z';
    const closeIso = '2026-12-01T18:00:00.000Z';
    const baseRules = mergeCampaignRules({
      window: {
        enabled: true,
        openAt: openIso,
        closeAt: closeIso,
        beforeOpenMessage: 'Opens Dec 1 at 10:00!',
        afterCloseMessage: 'Closed — see you next drop!'
      }
    });

    it('allows everything when disabled', () => {
      const disabled = mergeCampaignRules({ window: { ...baseRules.window, enabled: false } });
      expect(evaluateRegistrationWindow(disabled, Date.parse('2026-11-01T00:00:00.000Z'))).toEqual({ ok: true });
    });

    it('blocks before openAt with custom message', () => {
      const res = evaluateRegistrationWindow(baseRules, Date.parse('2026-12-01T09:59:59.000Z'));
      expect(res).toEqual({ ok: false, code: 'not_open_yet', message: 'Opens Dec 1 at 10:00!' });
    });

    it('allows inside the scheduled window', () => {
      const res = evaluateRegistrationWindow(baseRules, Date.parse('2026-12-01T14:00:00.000Z'));
      expect(res).toEqual({ ok: true });
    });

    it('blocks after closeAt with custom message', () => {
      const res = evaluateRegistrationWindow(baseRules, Date.parse('2026-12-01T18:00:01.000Z'));
      expect(res).toEqual({ ok: false, code: 'registration_closed', message: 'Closed — see you next drop!' });
    });

    it('immediately pauses new sign-ups when window.paused is true even if schedule is OFF', () => {
      const pausedRules = mergeCampaignRules({
        window: { ...DEFAULT_CAMPAIGN_RULES.window, enabled: false, paused: true, pausedMessage: 'Hold on — venue updating slots.' }
      });
      expect(evaluateRegistrationWindow(pausedRules)).toEqual({
        ok: false,
        code: 'registration_paused',
        message: 'Hold on — venue updating slots.'
      });
    });
  });

  describe('isReminderDue (Automatic Pre-Event Reminder Scheduler)', () => {
    const startIso = '2026-12-10T10:00:00.000Z';
    const baseRem = {
      enabled: true,
      hoursBefore: 24,
      eventStartAt: startIso,
      email: true,
      wa: false,
      attachPdf: true
    };

    it('fires inside [eventStartAt - hoursBefore, eventStartAt + 1h] and never fires twice', () => {
      expect(isReminderDue(baseRem, Date.parse('2026-12-09T09:59:00.000Z'))).toBe(false);
      expect(isReminderDue(baseRem, Date.parse('2026-12-09T10:00:00.000Z'))).toBe(true);
      expect(isReminderDue(baseRem, Date.parse('2026-12-10T10:30:00.000Z'))).toBe(true);
      expect(isReminderDue(baseRem, Date.parse('2026-12-10T12:00:00.000Z'))).toBe(false);
      expect(isReminderDue({ ...baseRem, lastSentAt: '2026-12-09T10:01:00.000Z' }, Date.parse('2026-12-09T11:00:00.000Z'))).toBe(false);
    });
  });

  describe('evaluateAccessGate', () => {
    it('allows open sign-up when disabled', () => {
      expect(evaluateAccessGate(DEFAULT_CAMPAIGN_RULES, 'anyone@gmail.com', '')).toEqual({ ok: true });
    });

    it('enforces shared passcode case-insensitively', () => {
      const rules = mergeCampaignRules({
        accessGate: { enabled: true, mode: 'passcode', passcode: '707VIP', allowedDomains: '' }
      });
      expect(evaluateAccessGate(rules, 'guest@gmail.com', '707vip')).toEqual({ ok: true });
      const denied = evaluateAccessGate(rules, 'guest@gmail.com', 'WRONG');
      expect(denied.ok).toBe(false);
      if (!denied.ok) expect(denied.code).toBe('passcode_required');
    });

    it('enforces authorized email domains with or without leading @', () => {
      const rules = mergeCampaignRules({
        accessGate: { enabled: true, mode: 'email_domain', passcode: '', allowedDomains: '@707.co.id, atmos.co.id' }
      });
      expect(evaluateAccessGate(rules, 'alvin@707.co.id')).toEqual({ ok: true });
      expect(evaluateAccessGate(rules, 'staff@ATMOS.CO.ID')).toEqual({ ok: true });
      const denied = evaluateAccessGate(rules, 'outsider@gmail.com');
      expect(denied.ok).toBe(false);
      if (!denied.ok) expect(denied.code).toBe('domain_restricted');
    });
  });

  describe('evaluateDoorHours', () => {
    const makeLocalDate = (h: number, m: number) => new Date(2026, 10, 27, h, m, 0);

    it('allows anytime when disabled', () => {
      expect(evaluateDoorHours(DEFAULT_CAMPAIGN_RULES, makeLocalDate(3, 0))).toEqual({ ok: true });
    });

    it('enforces standard daytime opening hours', () => {
      const rules = mergeCampaignRules({
        door: { ...DEFAULT_CAMPAIGN_RULES.door, doorHoursEnabled: true, doorOpenTime: '10:00', doorCloseTime: '22:00' }
      });
      expect(evaluateDoorHours(rules, makeLocalDate(10, 0))).toEqual({ ok: true });
      expect(evaluateDoorHours(rules, makeLocalDate(15, 30))).toEqual({ ok: true });
      expect(evaluateDoorHours(rules, makeLocalDate(9, 45)).ok).toBe(false);
      expect(evaluateDoorHours(rules, makeLocalDate(22, 15)).ok).toBe(false);
    });

    it('supports overnight after-party hours (e.g. 21:00 to 03:00)', () => {
      const rules = mergeCampaignRules({
        door: { ...DEFAULT_CAMPAIGN_RULES.door, doorHoursEnabled: true, doorOpenTime: '21:00', doorCloseTime: '03:00' }
      });
      expect(evaluateDoorHours(rules, makeLocalDate(23, 30))).toEqual({ ok: true });
      expect(evaluateDoorHours(rules, makeLocalDate(1, 15))).toEqual({ ok: true });
      expect(evaluateDoorHours(rules, makeLocalDate(14, 0)).ok).toBe(false);
    });
  });
});

import { Router } from 'express';
import crypto from 'crypto';
import { z } from 'zod';

export const aiRouter = Router();

const CopyItemSchema = z.object({
  i: z.number().int().min(0).max(100),
  k: z.string().min(1).max(24),
  p: z.string().max(180).optional().default(''),
  m: z.boolean().optional().default(false),
  t: z.string().min(1).max(400)
});

const ReviewCopyRequestSchema = z.object({
  brandName: z.string().max(80).optional().default(''),
  campaignTitle: z.string().max(120).optional().default(''),
  campaignGoal: z.string().max(40).optional().default(''),
  items: z.array(CopyItemSchema).max(60)
});

const RefineFieldRequestSchema = z.object({
  brandName: z.string().max(80).optional().default(''),
  campaignTitle: z.string().max(120).optional().default(''),
  campaignGoal: z.string().max(40).optional().default(''),
  pageRole: z.string().max(180).optional().default(''),
  widgetType: z.string().max(40).optional().default(''),
  fieldRole: z.string().min(1).max(60),
  multiline: z.boolean().optional().default(false),
  text: z.string().min(1).max(600),
  siblingContext: z.string().max(300).optional().default(''),
  bypassCache: z.boolean().optional().default(false)
});

type CopyCategory = 'typo' | 'grammar' | 'english' | 'clarity' | 'tone';

interface RawSuggestion {
  i: number;
  c: CopyCategory;
  s: string;
  r: string;
}

interface RefineOption {
  label: string;
  text: string;
  reason: string;
}

// Lightweight in-memory response caches (5 min TTL) so repeat clicks burn 0 tokens
const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 160;
const reviewCache = new Map<string, { expiresAt: number; suggestions: RawSuggestion[]; model: string }>();
const refineCache = new Map<string, { expiresAt: number; options: RefineOption[]; model: string }>();

// Gentle per-user cooldown to prevent accidental double-clicks on free tier
const lastReviewByUser = new Map<string, number>();
const lastRefineByUser = new Map<string, number>();

function hashPayload(payload: unknown): string {
  return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
}

function pruneMap<V extends { expiresAt: number }>(map: Map<string, V>) {
  const now = Date.now();
  for (const [key, entry] of map.entries()) {
    if (entry.expiresAt <= now) map.delete(key);
  }
  if (map.size > MAX_CACHE_ENTRIES) {
    const oldestKey = map.keys().next().value;
    if (oldestKey) map.delete(oldestKey);
  }
}

function normalizeLineBreaks(raw: string, allowMultiline: boolean): string {
  const unified = raw.replace(/\r\n/g, '\n').trim();
  if (!allowMultiline) {
    return unified.replace(/\s*\n+\s*/g, ' ').replace(/\s{2,}/g, ' ').trim();
  }
  return unified
    .split('\n')
    .map(line => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const WIDGET_PURPOSE_RULES = [
  'Author Intent & Context Rules (CRITICAL — ALWAYS Preserve the User\'s Real Meaning):',
  '1. FAITHFULNESS FIRST: Refine and elevate the exact message, instruction, warning, or sentiment the author wrote. NEVER discard their real message or replace it with a generic template.',
  '2. Respect specific UI surfaces indicated by fieldRole:',
  '   - Confirmation modal (e.g. confirmation modal heading/subtitle, confirm/retry buttons): Guests are reviewing matched personal details before claiming a pass. Cautionary warnings (e.g. "double-check your details", "do not continue if this is not you", "affects ticket access") are 100% intentional — keep that exact meaning and make it crisp, clear, and polite.',
  '   - Fallback sheet (e.g. fallback sheet heading/subtitle): Shown when a guest could not match their primary credential and is offered an alternative method (Email, Employee ID, etc.). Keep the helpful recovery meaning intact.',
  '   - Main entry screen (AccessVerification / RegistrationForm / RaffleForm / etc.): Do NOT assume WhatsApp unless the draft or context mentions WhatsApp — the field might be Email, Employee ID, Full Name, or a custom column.',
  '   - GuestEPass / LiveQueuePass: Positive confirmation screens celebrating pass delivery.',
  '3. Only replace the core meaning if the draft is clearly accidental gibberish/placeholder (e.g. "asdf", "ENTER YIO", "test 123") — NEVER override a coherent human instruction just because it contains cautious or negative words like "not you", "don\'t", "can\'t find", or "warning".'
].join('\n');

const REVIEW_SYSTEM_PROMPT = [
  'You are the lead copy editor for 707 (modern luxury fashion, culture & streetwear event activations viewed on a 393px mobile phone screen).',
  'Review every guest-facing copy item using full campaign context (brand, event title, campaignType, each item\'s pagePurpose, role, and multiline flag).',
  'Voice standard: confident, crisp, refined editorial English — welcoming yet minimal, zero exclamation spam, zero stiff corporate jargon.',
  WIDGET_PURPOSE_RULES,
  'Flag items ONLY when there is a meaningful improvement in one of these categories:',
  '- "typo": misspelling, accidental letters, or nonsensical draft text (infer true intent from pagePurpose + sibling items, e.g. "ENTER YIO" on a VIP Invite Verification page -> "VERIFY YOUR INVITATION").',
  '- "grammar": broken English grammar, agreement, or punctuation mistakes.',
  '- "english": Indonesian or non-English words in guest-facing copy (rewrite into natural 707 editorial English).',
  '- "clarity": confusing, wordy, or vague wording that weakens the page\'s goal.',
  '- "tone": phrasing that feels off-brand, overly casual, or robotic — always preserving the author\'s intended message.',
  'Proportional Layout & Line-Break Rules (CRITICAL):',
  '1. Keep text proportional and natural on a 393px mobile screen (~345px inner width).',
  '2. NEVER force a "\\n" line break when a heading, subtitle, or sentence fits comfortably on a single line (headings under ~26 chars and 1-sentence subtitles should ALWAYS stay single-line with zero "\\n").',
  '3. Let normal sentences wrap naturally via CSS — do NOT insert arbitrary mid-sentence "\\n" breaks.',
  '4. Only use "\\n" when truly intentional: separating two distinct paragraphs in longer body/email copy, or preserving a genuinely stacked multi-part pass title (e.g. "SUCCESS.\\nYOUR PASS IS READY.").',
  '5. When multiline=false, NEVER include "\\n".',
  '6. If an item is already clean, on-brand, and fits its page goal, OMIT it from the array.',
  '7. Put the ready-to-use English replacement in "suggested" (never repeat the broken text) and a concise <10-word note in "reason".',
  '8. Keep proper nouns, brand names, event names, dates, and venues intact unless clearly misspelled; match uppercase on short headings/buttons if original is uppercase.'
].join('\n');

const REFINE_SYSTEM_PROMPT = [
  'You are the lead copy editor for 707 (modern luxury fashion, culture & streetwear event activations rendered on a 393px mobile screen).',
  'Given one text field with its exact brand, event, campaignType, pagePurpose, widget, fieldRole, siblingContext, and multiline flag, rewrite and elevate the author\'s exact input text into 3 distinct, natural, ready-to-use English options.',
  WIDGET_PURPOSE_RULES,
  'Choose 3 meaningful, varied option angles based on the fieldRole (use crisp 1-2 word labels like "Clearer", "Editorial", "Shorter", "Warmer", "Direct", "Punchier", "Polished"):',
  '- For headings / headlines / pass titles: e.g. "Punchier", "Editorial", "Direct" (2-5 crisp words, uppercase if original is uppercase or a short title).',
  '- For subtitles / messages / warnings / email body: e.g. "Clearer", "Editorial", "Shorter" or "Warmer" (natural human rhythm, faithful to every key point in the author\'s draft).',
  '- For buttons / CTAs: e.g. "Crisp", "Action", "Minimal" (2-4 bold uppercase words).',
  'Editing & Mobile Line-Break Rules (CRITICAL):',
  '1. STAY TRUE TO THE DRAFT: Every one of the 3 options must express the author\'s actual message and key points (never swap their message for an unrelated generic prompt). Fix grammar, awkward phrasing, repetition, or casual wording ("please... please") into confident, human 707 English.',
  '2. Keep every option visually proportional on a 393px mobile screen (~345px inner text width).',
  '3. Prefer clean single-line flow whenever the text fits comfortably on one line — NEVER force unnecessary "\\n" breaks into short headings or into a single natural sentence.',
  '4. Let standard subtitles and sentences wrap naturally — NEVER split a single sentence mid-phrase with "\\n".',
  '5. Only use "\\n" when multiline=true AND there is a genuine multi-part or multi-paragraph break (such as a two-part stacked pass header like "SUCCESS.\\nYOUR PASS IS READY." or paragraph spacing in longer email/modal body copy).',
  '6. When multiline=false: strictly single-line text with NO "\\n" characters.',
  '7. If the input is Indonesian, mixed language, rough notes, or has typos, translate & elevate all 3 options into natural 707 editorial English while keeping the exact meaning.',
  '8. Stay faithful to proper nouns, brand names, event titles, and {{variables}} — never invent fake dates, venues, methods (like WhatsApp), or details not present in the draft or context.',
  '9. Keep each "reason" under 8 words.',
  '10. If "freshRetry" is true, generate 3 fresh, distinct phrasing angles that feel noticeably new while still staying faithful to the author\'s core message.'
].join('\n');

function getCandidateModels(): string[] {
  const primaryModel = String(process.env.GEMINI_MODEL || 'gemini-flash-lite-latest').trim();
  return Array.from(new Set([primaryModel, 'gemini-3.5-flash-lite', 'gemini-flash-latest']));
}

async function callGeminiJson(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPayload: string,
  responseSchema: Record<string, any>,
  maxOutputTokens = 1024,
  temperature = 0.35
): Promise<{ ok: true; data: any; model: string } | { ok: false; status: number; message: string }> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const generationConfig: Record<string, any> = {
    temperature,
    maxOutputTokens,
    responseMimeType: 'application/json',
    responseSchema
  };

  if (/gemini-2\.5/i.test(model)) {
    generationConfig.thinkingConfig = { thinkingBudget: 0 };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14000);

  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPayload }] }],
        generationConfig
      })
    });

    if (!resp.ok) {
      const errBody = await resp.json().catch(() => ({} as any));
      const detail = errBody?.error?.message || `Gemini API returned HTTP ${resp.status}`;
      return { ok: false, status: resp.status, message: detail };
    }

    const body: any = await resp.json();
    const rawText = body?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);
    return { ok: true, data: parsed, model };
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      return { ok: false, status: 504, message: 'AI request timed out. Please try again.' };
    }
    return { ok: false, status: 502, message: err?.message || 'Could not reach Gemini API.' };
  } finally {
    clearTimeout(timeout);
  }
}

aiRouter.post('/review-copy', async (req, res) => {
  const apiKey = String(process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(503).json({
      error: 'AI Copy Check isn’t connected yet. Add GEMINI_API_KEY to server/.env and restart the server.',
      code: 'ai_not_configured'
    });
  }

  const parsed = ReviewCopyRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid copy review payload.' });
  }

  const { brandName, campaignTitle, campaignGoal, items } = parsed.data;
  if (items.length === 0) {
    return res.json({ suggestions: [], cached: true, model: 'none', checkedCount: 0 });
  }

  pruneMap(reviewCache);
  const cacheKey = hashPayload({ brandName, campaignTitle, campaignGoal, items });
  const cached = reviewCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return res.json({
      suggestions: cached.suggestions,
      cached: true,
      model: cached.model,
      checkedCount: items.length
    });
  }

  const userKey = String((req as any).user?.id || req.ip || 'anon');
  const now = Date.now();
  if (now - (lastReviewByUser.get(userKey) || 0) < 2000) {
    return res.status(429).json({
      error: 'Please wait a couple seconds before running another copy check.',
      code: 'rate_limited'
    });
  }
  lastReviewByUser.set(userKey, now);

  const userPayload = JSON.stringify({
    brand: brandName || undefined,
    event: campaignTitle || undefined,
    campaignType: campaignGoal || undefined,
    items: items.map(it => ({
      index: it.i,
      pagePurpose: it.p || undefined,
      role: it.k,
      multiline: Boolean(it.m),
      text: it.t
    }))
  });

  const schema = {
    type: 'OBJECT',
    properties: {
      suggestions: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            index: { type: 'INTEGER', description: 'Matching index from input items.' },
            category: { type: 'STRING', enum: ['typo', 'grammar', 'english', 'clarity', 'tone'] },
            suggested: { type: 'STRING', description: 'Ready-to-use refined English replacement text (with clean \\n breaks only if multiline=true).' },
            reason: { type: 'STRING', description: 'Concise reason under 10 words.' }
          },
          required: ['index', 'category', 'suggested', 'reason']
        }
      }
    },
    required: ['suggestions']
  };

  let lastError: { status: number; message: string } = { status: 502, message: 'Copy check unavailable.' };
  for (const model of getCandidateModels()) {
    const result = await callGeminiJson(apiKey, model, REVIEW_SYSTEM_PROMPT, userPayload, schema, 1024);
    if (result.ok) {
      const list: any[] = Array.isArray(result.data?.suggestions) ? result.data.suggestions : [];
      const itemByIndex = new Map(items.map(it => [it.i, it]));
      const cleanSuggestions: RawSuggestion[] = [];
      const seen = new Set<number>();

      for (const entry of list) {
        const idx = Number(entry?.index ?? entry?.i);
        const orig = itemByIndex.get(idx);
        const rawSuggested = typeof (entry?.suggested ?? entry?.s) === 'string'
          ? String(entry?.suggested ?? entry?.s)
          : '';
        const suggested = orig ? normalizeLineBreaks(rawSuggested, Boolean(orig.m)) : '';
        const reason = typeof (entry?.reason ?? entry?.r) === 'string'
          ? String(entry?.reason ?? entry?.r).trim()
          : '';
        const cat = entry?.category ?? entry?.c;
        if (!orig || !suggested || seen.has(idx)) continue;
        if (suggested === orig.t.trim()) continue;
        if (cat !== 'typo' && cat !== 'grammar' && cat !== 'english' && cat !== 'clarity' && cat !== 'tone') continue;
        seen.add(idx);
        cleanSuggestions.push({
          i: idx,
          c: cat,
          s: suggested.slice(0, 400),
          r: reason.slice(0, 120) || 'Refined for tone and clarity'
        });
      }

      reviewCache.set(cacheKey, {
        expiresAt: Date.now() + CACHE_TTL_MS,
        suggestions: cleanSuggestions,
        model: result.model
      });
      return res.json({
        suggestions: cleanSuggestions,
        cached: false,
        model: result.model,
        checkedCount: items.length
      });
    }
    lastError = { status: result.status, message: result.message };
    if (result.status !== 429 && result.status !== 404 && result.status !== 503) break;
  }

  if (lastError.status === 429) {
    return res.status(429).json({
      error: 'Free-tier AI limit reached for a moment. Wait a few seconds and try again — you can still submit anytime.',
      code: 'quota_exceeded'
    });
  }
  return res.status(lastError.status >= 400 && lastError.status < 600 ? lastError.status : 502).json({
    error: lastError.message,
    code: 'ai_error'
  });
});

aiRouter.post('/refine-field', async (req, res) => {
  const apiKey = String(process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(503).json({
      error: 'AI Copy Refine isn’t connected yet. Add GEMINI_API_KEY to server/.env.',
      code: 'ai_not_configured'
    });
  }

  const parsed = RefineFieldRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid refine field payload.' });
  }

  const { brandName, campaignTitle, campaignGoal, pageRole, widgetType, fieldRole, multiline, text, siblingContext, bypassCache } = parsed.data;
  const trimmed = text.trim();
  if (!trimmed) {
    return res.status(400).json({ error: 'Write a word or draft first to refine.' });
  }

  pruneMap(refineCache);
  const cacheKey = hashPayload({ brandName, campaignGoal, pageRole, widgetType, fieldRole, multiline, trimmed, siblingContext });
  const cached = !bypassCache ? refineCache.get(cacheKey) : undefined;
  if (cached && cached.expiresAt > Date.now()) {
    return res.json({
      options: cached.options,
      refined: cached.options[0]?.text || trimmed,
      reason: cached.options[0]?.reason || '',
      cached: true,
      model: cached.model
    });
  }

  const userKey = String((req as any).user?.id || req.ip || 'anon');
  const now = Date.now();
  if (now - (lastRefineByUser.get(userKey) || 0) < 600) {
    return res.status(429).json({
      error: 'Give it a second before refining again.',
      code: 'rate_limited'
    });
  }
  lastRefineByUser.set(userKey, now);

  const userPayload = JSON.stringify({
    brand: brandName || undefined,
    event: campaignTitle || undefined,
    campaignType: campaignGoal || undefined,
    pagePurpose: pageRole || undefined,
    widget: widgetType || undefined,
    fieldRole,
    multiline: Boolean(multiline),
    context: siblingContext || undefined,
    freshRetry: bypassCache || undefined,
    text: trimmed
  });

  const schema = {
    type: 'OBJECT',
    properties: {
      options: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            label: { type: 'STRING', description: 'Short 1-2 word style tag, e.g. Punchier, Shorter, Editorial, Warmer, Fuller.' },
            text: { type: 'STRING', description: 'Ready-to-use 707 editorial English copy with balanced \\n line breaks if multiline=true.' },
            reason: { type: 'STRING', description: 'Brief note under 8 words.' }
          },
          required: ['label', 'text', 'reason']
        }
      }
    },
    required: ['options']
  };

  let lastError: { status: number; message: string } = { status: 502, message: 'Refine unavailable.' };
  for (const model of getCandidateModels()) {
    const result = await callGeminiJson(
      apiKey,
      model,
      REFINE_SYSTEM_PROMPT,
      userPayload,
      schema,
      768,
      bypassCache ? 0.72 : 0.35
    );
    if (result.ok) {
      const rawOptions: any[] = Array.isArray(result.data?.options) ? result.data.options : [];
      const seenTexts = new Set<string>();
      const cleanOptions: RefineOption[] = [];

      for (const opt of rawOptions) {
        const label = typeof opt?.label === 'string' ? opt.label.trim().slice(0, 24) : '';
        const normalized = typeof opt?.text === 'string' ? normalizeLineBreaks(opt.text, Boolean(multiline)) : '';
        const reason = typeof opt?.reason === 'string' ? opt.reason.trim().slice(0, 100) : '';
        if (!normalized) continue;
        const dedupeKey = normalized.toLowerCase();
        if (seenTexts.has(dedupeKey)) continue;
        seenTexts.add(dedupeKey);
        cleanOptions.push({
          label: label || `Option ${cleanOptions.length + 1}`,
          text: normalized.slice(0, 500),
          reason: reason || 'Refined for tone & clarity'
        });
        if (cleanOptions.length >= 3) break;
      }

      if (cleanOptions.length > 0) {
        refineCache.set(cacheKey, {
          expiresAt: Date.now() + CACHE_TTL_MS,
          options: cleanOptions,
          model: result.model
        });
        return res.json({
          options: cleanOptions,
          refined: cleanOptions[0].text,
          reason: cleanOptions[0].reason,
          cached: false,
          model: result.model
        });
      }
    } else {
      lastError = { status: result.status, message: result.message };
      if (result.status !== 429 && result.status !== 404 && result.status !== 503) break;
    }
  }

  if (lastError.status === 429) {
    return res.status(429).json({
      error: 'Free-tier AI limit reached for a moment. Try again in a few seconds.',
      code: 'quota_exceeded'
    });
  }
  return res.status(lastError.status >= 400 && lastError.status < 600 ? lastError.status : 502).json({
    error: lastError.message,
    code: 'ai_error'
  });
});

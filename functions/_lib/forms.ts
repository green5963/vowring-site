/**
 * Shared logic for POST /api/seed and POST /api/partners.
 *
 * Response contract (the front end relies on it):
 *   200 {"ok":true}                         stored, OR the email was already on file (S4: indistinguishable)
 *   400 {"ok":false,"error":"invalid","fields":[...]}   validation failed
 *   403 {"ok":false,"error":"turnstile"}    bot check failed
 *   500 {"ok":false,"error":"server"}       database or verification service error
 * A duplicate email must never change status, body, headers or the stored data. It is only logged.
 */
export interface D1Like {
  prepare(sql: string): { bind(...v: unknown[]): { run(): Promise<{ meta?: { changes?: number } }> } };
}
export interface Env {
  DB?: D1Like;
  TURNSTILE_SECRET?: string;
}

export const LOCALES = ['en', 'th', 'vi', 'id'] as const;
export const COUNTRIES = ['bn', 'kh', 'id', 'la', 'my', 'mm', 'ph', 'sg', 'th', 'tl', 'vn', 'other'] as const;
export const PHONE_OS = ['ios', 'android'] as const;
export const INTERESTS = ['sleep', 'stress', 'activity', 'other'] as const;
export const PARTNER_TYPES = ['distribution', 'media', 'investment', 'technology', 'other'] as const;

/** Version of the consent sentence shown on each form; change together with the copy (design) and privacy policy §1. */
export const CONSENT_VERSION = { seed: 'seed-v1', partners: 'partners-v1' } as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeEmail = (v: unknown): string => (typeof v === 'string' ? v.trim().toLowerCase() : '');
const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');
const oneOf = <T extends string>(list: readonly T[], v: unknown): v is T => typeof v === 'string' && (list as readonly string[]).includes(v);

type Result<T> = { ok: true; value: T } | { ok: false; fields: string[] };

export interface SeedInput { locale: string; name: string; email: string; country: string; phoneOs: string; interests: string | null }
export interface PartnerInput { locale: string; name: string; email: string; organisation: string; jobTitle: string | null; country: string; partnerType: string; message: string }

function common(b: Record<string, unknown>, fields: string[]) {
  const locale = b.locale; const name = text(b.name); const email = normalizeEmail(b.email);
  if (!oneOf(LOCALES, locale)) fields.push('locale');
  if (!name || name.length > 100) fields.push('name');
  if (!EMAIL_RE.test(email) || email.length > 254) fields.push('email');
  if (!oneOf(COUNTRIES, b.country)) fields.push('country');
  if (b.consent !== true) fields.push('consent');
  return { locale: String(locale), name, email, country: String(b.country) };
}

export function parseSeed(b: Record<string, unknown>): Result<SeedInput> {
  const fields: string[] = [];
  const c = common(b, fields);
  if (!oneOf(PHONE_OS, b.phoneOs)) fields.push('phoneOs');
  let interests: string | null = null;
  if (b.interests !== undefined && b.interests !== null) {
    if (!Array.isArray(b.interests) || !b.interests.every((i) => oneOf(INTERESTS, i))) fields.push('interests');
    else interests = INTERESTS.filter((i) => (b.interests as string[]).includes(i)).join(',') || null;
  }
  if (fields.length) return { ok: false, fields };
  return { ok: true, value: { ...c, phoneOs: String(b.phoneOs), interests } };
}

export function parsePartner(b: Record<string, unknown>): Result<PartnerInput> {
  const fields: string[] = [];
  const c = common(b, fields);
  const organisation = text(b.organisation); const jobTitle = text(b.jobTitle); const message = text(b.message);
  if (!organisation || organisation.length > 200) fields.push('organisation');
  if (jobTitle.length > 100) fields.push('jobTitle');
  if (!oneOf(PARTNER_TYPES, b.partnerType)) fields.push('partnerType');
  if (!message || message.length > 1000) fields.push('message');
  if (fields.length) return { ok: false, fields };
  return { ok: true, value: { ...c, organisation, jobTitle: jobTitle || null, partnerType: String(b.partnerType), message } };
}

const json = (status: number, body: unknown): Response =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export const success = (): Response => json(200, { ok: true });

async function verifyTurnstile(secret: string, token: unknown, ip: string | null): Promise<boolean> {
  if (typeof token !== 'string' || !token) return false;
  const form = new FormData();
  form.set('secret', secret);
  form.set('response', token);
  if (ip) form.set('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form, signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw new Error(`turnstile http ${r.status}`);
  return ((await r.json()) as { success?: boolean }).success === true;
}

/** Runs the shared pipeline: parse body, validate, Turnstile, insert (ignoring duplicates). */
export async function handleForm<T>(
  request: Request,
  env: Env,
  form: 'seed' | 'partners',
  parse: (b: Record<string, unknown>) => Result<T>,
  insert: (db: D1Like, v: T, consentAt: string, consentVersion: string) => Promise<number>,
): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    const raw = await request.json();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('shape');
    body = raw as Record<string, unknown>;
  } catch {
    return json(400, { ok: false, error: 'invalid', fields: [] });
  }
  const parsed = parse(body);
  if (!parsed.ok) return json(400, { ok: false, error: 'invalid', fields: parsed.fields });
  if (!env.DB || !env.TURNSTILE_SECRET) return json(500, { ok: false, error: 'server' });
  try {
    const human = await verifyTurnstile(env.TURNSTILE_SECRET, body.turnstileToken, request.headers.get('CF-Connecting-IP'));
    if (!human) return json(403, { ok: false, error: 'turnstile' });
    const changes = await insert(env.DB, parsed.value, new Date().toISOString(), CONSENT_VERSION[form]);
    // S4: a repeat email stores nothing and answers exactly like a first submission. Server log only.
    if (changes === 0) console.log(JSON.stringify({ form, event: 'duplicate_ignored' }));
    return success();
  } catch (e) {
    console.error(JSON.stringify({ form, event: 'server_error', message: e instanceof Error ? e.message : 'unknown' }));
    return json(500, { ok: false, error: 'server' });
  }
}

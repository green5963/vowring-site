import { handleForm, parseSeed, type Env } from '../_lib/forms';

/** POST /api/seed — seed-user application (S1–S7). Duplicate emails are silently ignored (S4). */
export const onRequestPost = ({ request, env }: { request: Request; env: Env }): Promise<Response> =>
  handleForm(request, env, 'seed', parseSeed, async (db, v, consentAt) => {
    const r = await db
      .prepare('INSERT INTO seed_applications (locale,name,email,country,phone_os,interests,consent_at) VALUES (?,?,?,?,?,?,?) ON CONFLICT(email) DO NOTHING')
      .bind(v.locale, v.name, v.email, v.country, v.phoneOs, v.interests, consentAt)
      .run();
    return r.meta?.changes ?? 0;
  });

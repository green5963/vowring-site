import { handleForm, parsePartner, type Env } from '../_lib/forms';

/** POST /api/partners — partnership enquiry (PA1–PA4). Duplicate emails are silently ignored (S4). */
export const onRequestPost = ({ request, env }: { request: Request; env: Env }): Promise<Response> =>
  handleForm(request, env, 'partners', parsePartner, async (db, v, consentAt, consentVersion) => {
    const r = await db
      .prepare('INSERT INTO partner_enquiries (locale,name,email,organisation,job_title,country,partner_type,message,consent_at,consent_version) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(email) DO NOTHING')
      .bind(v.locale, v.name, v.email, v.organisation, v.jobTitle, v.country, v.partnerType, v.message, consentAt, consentVersion)
      .run();
    return r.meta?.changes ?? 0;
  });

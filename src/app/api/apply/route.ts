import { APPLY_LIMITS, checkPdf, escapeHtml, hasPdfSignature, validateApplication } from '@/lib/apply';

/**
 * POST /api/apply: receives the Join application (multipart form) and emails it to the studio through Resend's
 * HTTP API, with the PDF attached and Reply-To set to the applicant.
 * Environment (set on the host, e.g. Vercel → Settings → Environment Variables):
 *   RESEND_API_KEY   required; without it the endpoint answers 503 and the form shows its fallback email
 *   APPLY_TO_EMAIL   inbox that receives applications (default t.rachidy@artesiast.com)
 *   APPLY_FROM_EMAIL sender on a domain verified in Resend (default Resend's test sender, which only delivers to
 *                    the Resend account's own address)
 * Responses: 200 {ok:true} · 400 {error:<field>} · 413 {error:'pdfSize'} · 503 {error:'not-configured'} · 502 {error:'send'}
 */
export const runtime = 'nodejs';

const json = (body: unknown, status = 200) => Response.json(body, { status });

export async function POST(req: Request) {
  const len = Number(req.headers.get('content-length') ?? 0);
  if (len > APPLY_LIMITS.pdfBytes + 64 * 1024) return json({ error: 'pdfSize' }, 413);

  let form: FormData;
  try { form = await req.formData(); } catch { return json({ error: 'bad-request' }, 400); }

  // honeypot: real people never see or fill this field
  if (typeof form.get('company') === 'string' && (form.get('company') as string).trim()) return json({ ok: true });

  const fields = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === 'string'));
  const v = validateApplication(fields);
  if (!v.ok) return json({ error: v.error }, 400);
  const app = v.value;

  let attachment: { filename: string; content: string } | null = null;
  const file = form.get('pdf');
  if (file instanceof File && file.size > 0) {
    const bad = checkPdf(file);
    if (bad) return json({ error: bad }, bad === 'pdfSize' ? 413 : 400);
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!hasPdfSignature(bytes)) return json({ error: 'pdfType' }, 400);
    const safeName = (file.name.replace(/[^\w.\- ]+/g, '_').slice(0, 100) || 'application').replace(/(\.pdf)?$/i, '.pdf');
    attachment = { filename: safeName, content: Buffer.from(bytes).toString('base64') };
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('[apply] RESEND_API_KEY is not set; application not delivered');
    return json({ error: 'not-configured' }, 503);
  }

  const rows: [string, string][] = [['Full name', app.name], ['Phone', app.phone], ['Email', app.email], ['Portfolio', app.portfolio]];
  const html = `<h2 style="font-family:Georgia,serif;font-weight:400">New application: ${escapeHtml(app.name)}</h2>
<table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">${rows
    .map(([k, val]) => `<tr><td style="padding:6px 16px 6px 0;color:#777">${k}</td><td style="padding:6px 0">${k === 'Portfolio' ? `<a href="${escapeHtml(val)}">${escapeHtml(val)}</a>` : escapeHtml(val)}</td></tr>`)
    .join('')}</table>
<p style="font-family:Arial,sans-serif;font-size:13px;color:#777">${attachment ? `PDF attached: ${escapeHtml(attachment.filename)}` : 'No PDF attached.'} Reply to this email to answer the applicant.</p>`;
  const text = `${rows.map(([k, val]) => `${k}: ${val}`).join('\n')}\n${attachment ? `PDF attached: ${attachment.filename}` : 'No PDF attached.'}`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.APPLY_FROM_EMAIL || 'Artesia Studio <onboarding@resend.dev>',
        to: [process.env.APPLY_TO_EMAIL || 't.rachidy@artesiast.com'],
        reply_to: app.email,
        subject: `Join application: ${app.name}`,
        html,
        text,
        ...(attachment ? { attachments: [attachment] } : {}),
      }),
    });
    if (!res.ok) {
      console.error('[apply] Resend answered', res.status, (await res.text()).slice(0, 300));
      return json({ error: 'send' }, 502);
    }
  } catch (e) {
    console.error('[apply] send failed', e);
    return json({ error: 'send' }, 502);
  }
  return json({ ok: true });
}

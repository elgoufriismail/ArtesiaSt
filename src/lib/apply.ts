/**
 * Join application: field rules shared by the form (sections/Join/ApplyDialog) and the endpoint (app/api/apply).
 * PDF limit 4 MB: serverless request bodies are capped at ~4.5 MB on Vercel, and the form fields ride along.
 */
export const APPLY_LIMITS = { pdfBytes: 4 * 1024 * 1024, name: 120, phone: 40, email: 254, portfolio: 500 } as const;

export interface Application { name: string; phone: string; email: string; portfolio: string }
export type ApplyError = 'name' | 'phone' | 'email' | 'portfolio' | 'pdfType' | 'pdfSize';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[\d\s().-]{6,}$/;

/** http(s) URLs only; a bare "example.com/me" gets https:// in front. Returns null when it is not a usable link. */
export function normalizePortfolio(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;
  try {
    const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(v) ? v : `https://${v}`);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    if (!u.hostname.includes('.')) return null;
    return u.toString();
  } catch {
    return null;
  }
}

/** Validates and trims the text fields; returns the clean application or the first failing field. */
export function validateApplication(input: Record<string, unknown>): { ok: true; value: Application } | { ok: false; error: ApplyError } {
  const str = (k: string) => (typeof input[k] === 'string' ? (input[k] as string).trim() : '');
  const name = str('name'), phone = str('phone'), email = str('email');
  if (!name || name.length > APPLY_LIMITS.name) return { ok: false, error: 'name' };
  if (!PHONE.test(phone) || phone.length > APPLY_LIMITS.phone) return { ok: false, error: 'phone' };
  if (!EMAIL.test(email) || email.length > APPLY_LIMITS.email) return { ok: false, error: 'email' };
  const portfolio = normalizePortfolio(str('portfolio'));
  if (!portfolio || portfolio.length > APPLY_LIMITS.portfolio) return { ok: false, error: 'portfolio' };
  return { ok: true, value: { name, phone, email, portfolio } };
}

/** Client-side PDF check (type / extension and size). The server also checks the %PDF signature. */
export function checkPdf(file: { name: string; type: string; size: number }): ApplyError | null {
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
  if (!isPdf) return 'pdfType';
  if (file.size > APPLY_LIMITS.pdfBytes) return 'pdfSize';
  return null;
}

/** True when the bytes start with the PDF signature "%PDF-". */
export function hasPdfSignature(bytes: Uint8Array): boolean {
  return bytes.length >= 5 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d;
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

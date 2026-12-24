import { test } from 'node:test';
import assert from 'node:assert/strict';
import { APPLY_LIMITS, checkPdf, escapeHtml, hasPdfSignature, normalizePortfolio, validateApplication } from '../../src/lib/apply.ts';

const good = { name: '  Sara Amrani ', phone: '+212 6 12 34 56 78', email: 'sara@example.com', portfolio: 'behance.net/sara' };

test('validateApplication: trims, accepts a valid application and adds https:// to bare links', () => {
  const r = validateApplication(good);
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual(r.value, { name: 'Sara Amrani', phone: '+212 6 12 34 56 78', email: 'sara@example.com', portfolio: 'https://behance.net/sara' });
});

test('validateApplication: reports the first bad field', () => {
  assert.deepEqual(validateApplication({ ...good, name: '   ' }), { ok: false, error: 'name' });
  assert.deepEqual(validateApplication({ ...good, phone: 'call me' }), { ok: false, error: 'phone' });
  assert.deepEqual(validateApplication({ ...good, email: 'sara@' }), { ok: false, error: 'email' });
  assert.deepEqual(validateApplication({ ...good, portfolio: 'javascript:alert(1)' }), { ok: false, error: 'portfolio' });
  assert.deepEqual(validateApplication({ ...good, portfolio: 'localhost' }), { ok: false, error: 'portfolio' });
  assert.deepEqual(validateApplication({}), { ok: false, error: 'name' });
});

test('normalizePortfolio: http(s) only', () => {
  assert.equal(normalizePortfolio('https://vimeo.com/x'), 'https://vimeo.com/x');
  assert.equal(normalizePortfolio('http://site.ma'), 'http://site.ma/');
  assert.equal(normalizePortfolio('ftp://site.ma'), null);
  assert.equal(normalizePortfolio(''), null);
});

test('checkPdf: type and 4 MB limit', () => {
  assert.equal(checkPdf({ name: 'cv.pdf', type: 'application/pdf', size: 1000 }), null);
  assert.equal(checkPdf({ name: 'CV.PDF', type: '', size: 1000 }), null);
  assert.equal(checkPdf({ name: 'cv.docx', type: 'application/msword', size: 1000 }), 'pdfType');
  assert.equal(checkPdf({ name: 'cv.pdf', type: 'application/pdf', size: APPLY_LIMITS.pdfBytes + 1 }), 'pdfSize');
});

test('hasPdfSignature and escapeHtml', () => {
  assert.equal(hasPdfSignature(new TextEncoder().encode('%PDF-1.7 ...')), true);
  assert.equal(hasPdfSignature(new TextEncoder().encode('<html>')), false);
  assert.equal(escapeHtml(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
});

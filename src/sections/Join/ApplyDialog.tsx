'use client';

import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties, type DragEvent, type FormEvent, type ReactNode } from 'react';
import { X, FilePdf, UploadSimple } from '@phosphor-icons/react';
import { SubmitPill, type SubmitState } from '@/components/ui/SubmitPill';
import { useScrollLock } from '@/hooks/useScrollLock';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { ANIM } from '@/animations/config';
import { checkPdf, normalizePortfolio, type ApplyError } from '@/lib/apply';
import { JOIN } from '@/content/site';
import styles from './ApplyDialog.module.css';

const F = JOIN.form;
const CLOSE_MS = 500; // matches the panel's exit transition

const fmtSize = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

/**
 * Join application panel: a native modal <dialog> (focus trap, Esc, inert page) that slides in from the right on
 * desktop / tablet and up from the bottom on phone, over a blurred dim backdrop. Fields: full name, phone, email,
 * portfolio link (all required) and an optional PDF (drop zone or file picker, PDF ≤ 4 MB). Submits multipart to
 * /api/apply with the site's SubmitPill (Loading → Success), then swaps to a thank-you view. A failed send keeps the
 * fields and shows the studio email as a fallback. Page scroll (and Lenis) is locked while open.
 */
export function ApplyDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [shown, setShown] = useState(false); // drives the enter / exit transition
  const [state, setState] = useState<SubmitState>('idle');
  const [done, setDone] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<ApplyError | null>(null);
  const [sendError, setSendError] = useState(false);
  const [drag, setDrag] = useState(false);
  const touch = useBreakpoint() !== 'desktop';
  useScrollLock(open);

  // open: showModal, then flip `shown` on the next frame so the transition runs; close: reverse, then close()
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open) {
      if (!d.open) d.showModal();
      const id = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(id);
    }
    setShown(false);
    const t = window.setTimeout(() => { if (d.open) d.close(); }, CLOSE_MS);
    return () => window.clearTimeout(t);
  }, [open]);

  // after a successful send, the next open starts from a fresh form
  useEffect(() => {
    if (open || !done) return;
    const t = window.setTimeout(() => {
      formRef.current?.reset(); setFile(null); setDone(false); setState('idle'); setSendError(false);
    }, CLOSE_MS);
    return () => window.clearTimeout(t);
  }, [open, done]);

  const pick = (f: File | null | undefined) => {
    setSendError(false);
    if (!f) { setFile(null); setFileError(null); return; }
    const err = checkPdf(f);
    setFileError(err);
    setFile(err ? null : f);
    if (err && fileRef.current) fileRef.current.value = '';
  };
  const onFile = (e: ChangeEvent<HTMLInputElement>) => pick(e.target.files?.[0]);
  const onDrop = (e: DragEvent) => {
    e.preventDefault(); setDrag(false);
    pick(e.dataTransfer.files?.[0]);
  };
  const removeFile = () => { if (fileRef.current) fileRef.current.value = ''; pick(null); };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === 'loading') return;
    const form = e.currentTarget;
    const portfolio = form.elements.namedItem('portfolio') as HTMLInputElement;
    const norm = normalizePortfolio(portfolio.value);
    if (!norm) { portfolio.setCustomValidity('Please enter a link to your portfolio, e.g. https://behance.net/you'); portfolio.reportValidity(); return; }
    portfolio.value = norm;
    const data = new FormData(form);
    data.delete('pdf');
    if (file) data.set('pdf', file, file.name);
    setSendError(false); setState('loading');
    try {
      const res = await fetch('/api/apply', { method: 'POST', body: data });
      if (!res.ok) throw new Error(String(res.status));
      setState('success');
      window.setTimeout(() => setDone(true), 700);
    } catch {
      setState('idle'); setSendError(true);
    }
  };

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      data-shown={shown ? '' : undefined}
      aria-labelledby="apply-title"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className={styles.panel} data-lenis-prevent>
        <button type="button" className={styles.close} onClick={onClose} aria-label={F.close}><X size={20} weight="regular" /></button>

        {done ? (
          <div className={styles.thanks} role="status">
            <div className={styles.check} aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" /><path d="M15 27l7 7 15-16" /></svg></div>
            <h2 className={`t-serif-h2 ${styles.title}`}>{F.success.title}</h2>
            <p className="t-body">{F.success.body}</p>
            <button type="button" className={styles.textBtn} onClick={onClose}>{F.success.close}</button>
          </div>
        ) : (
          <>
            <header className={styles.head}>
              <p className={`t-eyebrow ${styles.st}`} style={{ '--i': 0 } as CSSProperties}>{F.eyebrow}</p>
              <h2 id="apply-title" className={`t-serif-h2 ${styles.title} ${styles.st}`} style={{ '--i': 1 } as CSSProperties}>{F.title}</h2>
              <p className={`t-body ${styles.st}`} style={{ '--i': 2 } as CSSProperties}>{F.intro}</p>
            </header>

            <form ref={formRef} className={styles.form} onSubmit={onSubmit}>
              <Field i={3} id="apply-name" label={F.fields.name.label}>
                <input id="apply-name" className={styles.input} name="name" type="text" required maxLength={120} autoComplete="name" placeholder={F.fields.name.placeholder} />
              </Field>
              <Field i={4} id="apply-phone" label={F.fields.phone.label}>
                <input id="apply-phone" className={styles.input} name="phone" type="tel" required maxLength={40} pattern="\+?[0-9\s\(\)\.\-]{6,}" autoComplete="tel" inputMode="tel" placeholder={F.fields.phone.placeholder} />
              </Field>
              <Field i={5} id="apply-email" label={F.fields.email.label}>
                <input id="apply-email" className={styles.input} name="email" type="email" required maxLength={254} autoComplete="email" placeholder={F.fields.email.placeholder} />
              </Field>
              <Field i={6} id="apply-portfolio" label={F.fields.portfolio.label}>
                <input id="apply-portfolio" className={styles.input} name="portfolio" type="text" required maxLength={500} inputMode="url" autoComplete="url" placeholder={F.fields.portfolio.placeholder} onInput={(e) => e.currentTarget.setCustomValidity('')} />
              </Field>

              <div className={`${styles.fileGroup} ${styles.st}`} style={{ '--i': 7 } as CSSProperties}>
                <span className={styles.label} id="apply-pdf-label">{F.fields.pdf.label}</span>
                {file ? (
                  <div className={styles.fileChip}>
                    <FilePdf size={28} weight="light" aria-hidden="true" />
                    <span className={styles.fileName}>{file.name}<small>{fmtSize(file.size)}</small></span>
                    <button type="button" className={styles.fileRemove} onClick={removeFile} aria-label={F.fields.pdf.remove}><X size={16} /></button>
                  </div>
                ) : (
                  <label
                    htmlFor="apply-pdf"
                    className={styles.drop}
                    data-drag={drag ? '' : undefined}
                    onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                    onDragLeave={() => setDrag(false)}
                    onDrop={onDrop}
                  >
                    <UploadSimple size={24} weight="light" aria-hidden="true" />
                    <span>{F.fields.pdf.drop}<u>{F.fields.pdf.browse}</u></span>
                    <small>{F.fields.pdf.hint}</small>
                  </label>
                )}
                {/* always mounted; the chosen file (picked or dropped) is added to the request from state */}
                <input ref={fileRef} id="apply-pdf" className={styles.fileInput} type="file" name="pdf" accept="application/pdf,.pdf" onChange={onFile} aria-labelledby="apply-pdf-label" />
                {fileError && <p className={styles.error} role="alert">{F.errors[fileError as 'pdfType' | 'pdfSize']}</p>}
              </div>

              {/* honeypot (hidden from people and assistive tech) */}
              <input className={styles.hp} type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />

              <div className={`${styles.submit} ${styles.st}`} style={{ '--i': 8 } as CSSProperties}>
                <SubmitPill state={state} touch={touch} tone="green" width={214} labels={F.submit} loadingLag={ANIM.formButton.lagLoading.booking} dataRef="Join/Apply/Submit" />
                {sendError && <p className={styles.error} role="alert">{F.errors.send}<a href={`mailto:${F.contactEmail}`}>{F.contactEmail}</a>.</p>}
              </div>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}

function Field({ i, id, label, children }: { i: number; id: string; label: string; children: ReactNode }) {
  return (
    <div className={`${styles.group} ${styles.st}`} style={{ '--i': i } as CSSProperties}>
      <label className={styles.label} htmlFor={id}>{label} <span aria-hidden="true">*</span></label>
      <div className={styles.field}>{children}</div>
    </div>
  );
}

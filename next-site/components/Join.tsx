'use client';
import { useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check } from './icons';
import { useShare } from './useShare';
import { WARDS } from '@/lib/data';

const ROLES = ['Voter', 'Volunteer', 'Mobiliser', 'Polling agent', 'Donor'];
const MAX_PHOTO = 20 * 1024 * 1024; // what people may pick
const SEND_LIMIT = 4 * 1024 * 1024;   // what the server accepts

/** Phone photos are often 5 to 15 MB. Shrink anything large to a 1600 px JPEG before sending. */
async function shrinkPhoto(file: File): Promise<File> {
  if (file.size <= 1.5 * 1024 * 1024 || file.type === 'image/gif') return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const blob = await new Promise<Blob | null>(res => canvas.toBlob(res, 'image/jpeg', 0.85));
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return file;
  }
}

export default function Join() {
  const { pageUrl, links } = useShare();
  const formRef = useRef<HTMLFormElement>(null);
  const thanksRef = useRef<HTMLDivElement>(null);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);

  function copyLink() {
    const ok = () => { setCopied(true); setTimeout(() => setCopied(false), 2000); };
    if (navigator.clipboard) navigator.clipboard.writeText(pageUrl).then(ok, ok); else ok();
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const required = Array.from(form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('[required]'));
    const bad = required.filter(el => (el instanceof HTMLInputElement && el.type === 'checkbox' ? !el.checked : !String(el.value).trim()));
    const email = form.elements.namedItem('email') as HTMLInputElement;
    if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) bad.push(email);
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    if (bad.length) {
      bad.forEach(el => el.setAttribute('aria-invalid', 'true'));
      bad[0].focus();
      setMsg({ text: 'Please fill in the fields marked with *.', ok: false });
      return;
    }
    const pic = (form.elements.namedItem('picture') as HTMLInputElement).files?.[0];
    if (pic && pic.size > MAX_PHOTO) { setMsg({ text: 'That photo is larger than 20 MB. Please choose a smaller one.', ok: false }); return; }

    setBusy(true); setMsg({ text: 'Sending…', ok: true }); setProgress(0);
    const data = new FormData(form);
    if (pic && pic.size > 0) {
      const small = await shrinkPhoto(pic);
      if (small.size > SEND_LIMIT) { setBusy(false); setProgress(null); setMsg({ text: 'That photo is too large. Please choose a smaller one.', ok: false }); return; }
      data.set('picture', small, small.name);
    }

    // XMLHttpRequest rather than fetch, for upload progress on slow connections
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = ev => { if (ev.lengthComputable) setProgress(Math.round((ev.loaded / ev.total) * 100)); };
    xhr.onload = () => {
      setBusy(false); setProgress(null);
      let res: { status?: string; message?: string } | null = null;
      try { res = JSON.parse(xhr.responseText); } catch { res = null; }
      if (xhr.status === 200 && res?.status === 'success') { setDone(true); setMsg(null); setTimeout(() => thanksRef.current?.focus(), 0); }
      else setMsg({ text: res?.message || 'Something went wrong. Please try again.', ok: false });
    };
    xhr.onerror = () => { setBusy(false); setProgress(null); setMsg({ text: 'We could not reach the server. Check your connection and try again.', ok: false }); };
    xhr.open('POST', '/api/join');
    xhr.send(data);
  }

  return (
    <section className="join sec on-dark" id="join" aria-labelledby="join-title">
      <div className="wrap join__grid">
        <div className="join__aside">
          <h2 className="h2" id="join-title" data-r="mask">Join the campaign</h2>
          <p className="lead" data-r="up">Volunteer, mobilise your street, serve as a polling agent, or tell us what your community needs next. The campaign team in your ward will reach out.</p>
          <div className="share">
            <h3>Share this site</h3>
            <div className="share__row">
              <a className="sbtn sbtn--wa" href={links.wa} target="_blank" rel="noopener">WhatsApp</a>
              <a className="sbtn sbtn--x" href={links.x} target="_blank" rel="noopener">X</a>
              <a className="sbtn sbtn--fb" href={links.fb} target="_blank" rel="noopener">Facebook</a>
              <a className="sbtn sbtn--tg" href={links.tg} target="_blank" rel="noopener">Telegram</a>
              <button className="sbtn sbtn--cp" type="button" onClick={copyLink}>{copied ? 'Link copied' : 'Copy link'}</button>
            </div>
          </div>
        </div>

        <form className={`form${done ? ' is-done' : ''}`} ref={formRef} onSubmit={onSubmit} noValidate encType="multipart/form-data">
          <div className="form__fields">
            <h3>I&apos;m in for Bende</h3>
            <p className="sub">Fields marked <span style={{ color: 'var(--crimson)' }}>*</span> are required.</p>
            <div className="frow">
              <div className="field field--full"><label htmlFor="f-name">Full name <span>*</span></label><input id="f-name" name="fullname" autoComplete="name" required /></div>
              <div className="field"><label htmlFor="f-phone">Phone number <span>*</span></label><input id="f-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required /></div>
              <div className="field"><label htmlFor="f-wa">WhatsApp number</label><input id="f-wa" name="whatsapp" type="tel" inputMode="tel" /></div>
              <div className="field field--full"><label htmlFor="f-email">Email <span>*</span></label><input id="f-email" name="email" type="email" autoComplete="email" required /></div>
              <div className="field field--full">
                <span style={{ fontSize: 14, fontWeight: 700 }}>I&apos;m joining as</span>
                <div className="roles-pick" role="radiogroup" aria-label="I'm joining as">
                  {ROLES.map((r, i) => <label key={r}><input type="radio" name="reaching_as" value={r} defaultChecked={i === 0} /><span>{r}</span></label>)}
                </div>
              </div>
              <div className="field">
                <label htmlFor="f-ward">Your ward <span>*</span></label>
                <select id="f-ward" name="ward" required defaultValue="">
                  <option value="">Choose your ward</option>
                  {[...WARDS, 'I vote outside Bende'].map(w => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
              <div className="field"><label htmlFor="f-pu">Polling unit</label><input id="f-pu" name="polling_unit" placeholder="e.g. Central School, Bende" /></div>
              <div className="field field--full"><label htmlFor="f-msg">Your message <span>*</span></label><textarea id="f-msg" name="message" required placeholder="What should the campaign know about your community?" /></div>
              <div className="field field--full"><label htmlFor="f-pic">Add a photo (optional, max 20 MB)</label><input id="f-pic" name="picture" type="file" accept="image/jpeg,image/png,image/webp,image/gif" /></div>
            </div>
            <input type="hidden" name="state" value="Abia" />
            <input type="hidden" name="lga" value="Bende" />
            <label className="consent"><input type="checkbox" id="f-ok" required /> <span>I&apos;m eligible to vote and I agree that the campaign may contact me about the 2027 election.</span></label>
            <div className="progress" style={{ display: progress === null ? 'none' : 'block' }}><i style={{ width: `${progress ?? 0}%` }} /></div>
            <button className="btn btn--crimson" type="submit" disabled={busy}>Send and join <ArrowRight /></button>
            <p className={`form__msg${msg ? (msg.ok ? ' ok' : ' err') : ''}`} role="status">{msg?.text}</p>
          </div>
          <div className="thanks" tabIndex={-1} ref={thanksRef}>
            <span className="medal" aria-hidden="true"><Check /></span>
            <h3>Daalu. You&apos;re in.</h3>
            <p>Thank you for standing with Bende. The campaign team in your ward will be in touch.</p>
            <p style={{ marginTop: 20 }}><a className="btn btn--crimson" href="#posters">Share a poster next</a></p>
          </div>
        </form>
      </div>
    </section>
  );
}

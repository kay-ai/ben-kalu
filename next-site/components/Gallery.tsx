'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from './icons';
import { SECTOR_LABEL, type Sector } from '@/lib/data';
import { GALLERY, OTHER_LABEL, PHOTO_SECTORS, PHOTO_WARDS, driveEmbed, photosHref, picSrc, sectorName, type Pic } from '@/lib/gallery';

type Group = { id: string; label: string; pics: Pic[] };

/** Deal photos of different sites in turn, so near-identical shots of one site do not sit side by side. */
function spread(pics: Pic[]) {
  const bySite = new Map<string, Pic[]>();
  pics.forEach(p => { const k = p.w + p.t; bySite.set(k, [...(bySite.get(k) || []), p]); });
  const lists = [...bySite.values()], out: Pic[] = [];
  for (let i = 0; out.length < pics.length; i++) lists.forEach(l => { if (l[i]) out.push(l[i]); });
  return out;
}

const readUrl = () => {
  const q = new URLSearchParams(window.location.search);
  const type = q.get('type') || '';
  const ward = q.get('ward') || '';
  return {
    type: (PHOTO_SECTORS as string[]).includes(type) ? type : '',
    ward: PHOTO_WARDS.includes(ward) ? ward : ''
  };
};

/**
 * Every photograph from the campaign's Drive folders, filterable by project type and by ward.
 * The page is built with all photos shown; the type and ward in the address (?type=roads&ward=Bende) are applied once it loads.
 */
export default function Gallery() {
  const [type, setType] = useState('');
  const [ward, setWard] = useState('');

  useEffect(() => {
    const apply = () => { const f = readUrl(); setType(f.type); setWard(f.ward); };
    apply();
    addEventListener('popstate', apply);
    return () => removeEventListener('popstate', apply);
  }, []);

  const choose = (next: { type?: string; ward?: string }) => {
    const t = next.type ?? type, w = next.ward ?? ward;
    setType(t); setWard(w);
    history.replaceState(null, '', photosHref({ type: t, ward: w }));
  };

  const inWard = useMemo(() => GALLERY.filter(p => !ward || p.w === ward), [ward]);
  const ofType = useMemo(() => GALLERY.filter(p => !type || p.s === type), [type]);
  const shown = useMemo(() => inWard.filter(p => !type || p.s === type), [inWard, type]);

  // with a type chosen the photos are grouped by ward, otherwise by type
  const groups = useMemo<Group[]>(() => {
    if (type) {
      return PHOTO_WARDS.map(w => ({ id: w, label: w, pics: spread(shown.filter(p => p.w === w)) })).filter(g => g.pics.length);
    }
    const g: Group[] = PHOTO_SECTORS.map(s => ({ id: s, label: SECTOR_LABEL[s], pics: spread(shown.filter(p => p.s === s)) }));
    g.push({ id: 'other', label: OTHER_LABEL, pics: spread(shown.filter(p => !p.s)) });
    return g.filter(x => x.pics.length);
  }, [shown, type]);
  const flat = useMemo(() => groups.flatMap(g => g.pics), [groups]);

  const title = type && ward ? `${SECTOR_LABEL[type as Sector]} in ${ward}` : type ? `${SECTOR_LABEL[type as Sector]} across Bende` : ward ? `${ward} ward` : 'All of Bende';

  /* ---------- viewer ---------- */
  const dlg = useRef<HTMLDialogElement>(null);
  const [cur, setCur] = useState(-1);
  const open = (p: Pic) => { setCur(flat.indexOf(p)); dlg.current?.showModal?.(); };
  const step = useCallback((d: number) => setCur(i => (i + d + flat.length) % flat.length), [flat.length]);
  const pic = cur >= 0 ? flat[cur] : undefined;
  useEffect(() => {
    if (cur < 0) return;
    [flat[(cur + 1) % flat.length], flat[(cur - 1 + flat.length) % flat.length]].forEach(p => {
      if (p && !p.v) { const im = new window.Image(); im.src = picSrc(p, 1400); }
    });
  }, [cur, flat]);
  const touch = useRef<number | null>(null);

  let n = 0;
  return (
    <>
      <div className="gal__bar">
        <div className="wrap">
          <div className="gal__row" role="group" aria-label="Project type">
            <span className="gal__lab">Type</span>
            <button type="button" className="chip" aria-pressed={!type} onClick={() => choose({ type: '' })}>All types <small>{inWard.length}</small></button>
            {PHOTO_SECTORS.map(s => {
              const c = inWard.filter(p => p.s === s).length;
              return (
                <button key={s} type="button" className="chip" aria-pressed={type === s} disabled={!c} onClick={() => choose({ type: s })}>
                  {SECTOR_LABEL[s]} <small>{c}</small>
                </button>
              );
            })}
          </div>
          <div className="gal__row" role="group" aria-label="Ward">
            <span className="gal__lab">Ward</span>
            <button type="button" className="chip" aria-pressed={!ward} onClick={() => choose({ ward: '' })}>All wards <small>{ofType.length}</small></button>
            {PHOTO_WARDS.map(w => {
              const c = ofType.filter(p => p.w === w).length;
              return (
                <button key={w} type="button" className="chip" aria-pressed={ward === w} disabled={!c} onClick={() => choose({ ward: w })}>
                  {w} <small>{c}</small>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="wrap gal__body" aria-live="polite">
        <p className="gal__now"><b>{title}</b> <span>{shown.length} {shown.length === 1 ? 'photo' : 'photos'}</span></p>
        {groups.map(g => (
          <section key={g.id} className="gal__group" aria-label={g.label}>
            {groups.length > 1 && <h2 className="gal__h">{g.label} <small>{g.pics.length}</small></h2>}
            <div className="gal__grid">
              {g.pics.map(p => {
                const eager = n++ < 8;
                return (
                  <button key={p.k} type="button" className={`gp${p.v ? ' gp--video' : ''}`} style={{ aspectRatio: String(p.r) }} onClick={() => open(p)} aria-label={`${p.v ? 'Play video' : 'Open photo'}: ${p.t}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized static files, served as they are */}
                    <img src={picSrc(p, 600)} alt={p.t} width={600} height={Math.round(600 / p.r)} loading={eager ? 'eager' : 'lazy'} decoding="async" />
                    {p.v && <span className="gp__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg></span>}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <dialog
        className="lb lb--gal"
        ref={dlg}
        aria-label="Photo viewer"
        onClose={() => setCur(-1)}
        onClick={e => { if (e.target === dlg.current) dlg.current?.close(); }}
        onKeyDown={e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); }}
        onTouchStart={e => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={e => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
        }}
      >
        <button className="lb__close" aria-label="Close" onClick={() => dlg.current?.close()}>×</button>
        {flat.length > 1 && <button className="lb__nav lb__prev" aria-label="Previous photo" onClick={() => step(-1)}><ChevronLeft /></button>}
        {pic && (pic.v ? (
          <div className="lb__video"><iframe key={pic.k} src={driveEmbed(pic.v)} title={pic.t} allow="autoplay; fullscreen; encrypted-media" allowFullScreen /></div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- full-size viewer swaps sources on demand
          <img key={pic.k} src={picSrc(pic, 1400)} alt={pic.t} />
        ))}
        {flat.length > 1 && <button className="lb__nav lb__next" aria-label="Next photo" onClick={() => step(1)}><ChevronRight /></button>}
        {pic && (
          <p className="lb__info">
            <span>{pic.t}</span>
            <span className="lb__meta">{pic.w} · {sectorName(pic.s)} · {cur + 1} / {flat.length}</span>
          </p>
        )}
      </dialog>
    </>
  );
}

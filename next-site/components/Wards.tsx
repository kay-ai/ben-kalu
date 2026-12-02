'use client';
import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useExplorer } from './ExplorerContext';
import WardStage from './WardStage';
import { ArrowRight, ChevronLeft, ChevronRight, Search, SectorIcon } from './icons';
import { photoCount, photosHref } from '@/lib/gallery';
import { PROJECTS, SECTOR_LABEL, SECTOR_ORDER, WARD_CHOICES, inScope, photosFor, scopeLabel, scopeLine, type Sector } from '@/lib/data';

export default function Wards() {
  const { scope, sector, setScope, setSector } = useExplorer();
  const [query, setQuery] = useState('');
  const [q, setQ] = useState('');
  const [animKey, setAnimKey] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  // debounce the search box
  useEffect(() => { const t = setTimeout(() => setQ(query), 120); return () => clearTimeout(t); }, [query]);

  const inWard = useMemo(() => PROJECTS.filter(p => inScope(p, scope)), [scope]);
  const sectorCounts = useMemo(() => {
    const c: Partial<Record<Sector, number>> = {};
    inWard.forEach(p => { c[p.s] = (c[p.s] || 0) + 1; });
    return c;
  }, [inWard]);
  const activeSector = sector !== 'all' && sectorCounts[sector as Sector] ? sector : 'all';
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return inWard.filter(p => (activeSector === 'all' || p.s === activeSector) && (!needle || p.t.toLowerCase().includes(needle) || p.w.toLowerCase().includes(needle)));
  }, [inWard, activeSector, q]);
  const nOngoing = inWard.filter(p => p.st === 'ongoing').length;
  const nAwaiting = inWard.filter(p => p.st === 'awaiting').length;
  const photos = photosFor(scope).slice(0, 5);
  const showWard = scope === 'all' || scope === 'wide';

  useEffect(() => { setAnimKey(k => k + 1); if (listRef.current) listRef.current.scrollTop = 0; }, [scope, activeSector]);

  // lightbox
  const lbRef = useRef<HTMLDialogElement>(null);
  const [lbI, setLbI] = useState(0);
  const openLb = (i: number) => { setLbI(i); lbRef.current?.showModal?.(); };
  const stepLb = (d: number) => setLbI(i => (i + d + photos.length) % photos.length);
  const lbPhoto = photos[lbI];

  return (
    <section className="wards sec on-dark" id="wards" aria-labelledby="wards-title">
      <div className="wrap">
        <div className="sec__head">
          <div><h2 className="h2" id="wards-title" data-r="mask">Projects in your ward</h2></div>
          <p className="lead muted" data-r="up">Each column is a ward, as tall as the number of projects in it. Pick your ward to see every project, its status and photographs.</p>
        </div>

        <div className="wards__grid">
          <div>
            <WardStage selected={scope} onSelect={setScope} />
            <div className="wardpick" role="group" aria-label="Choose a ward">
              {WARD_CHOICES.map(c => (
                <button key={c.key} type="button" className="chip" aria-pressed={scope === c.key} onClick={() => setScope(c.key)}>
                  {c.label} <small>{c.n}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="panel" aria-live="polite">
            <div className="panel__head">
              <div>
                <h3 className="panel__ward">{scopeLabel(scope)}</h3>
                <p className="panel__count"><b>{inWard.length}</b> projects <span>{scopeLine(scope)}</span></p>
              </div>
              <div className="statuses">
                {nOngoing > 0 && <span className="st st--ongoing">{nOngoing} under way</span>}
                {nAwaiting > 0 && <span className="st st--awaiting">{nAwaiting} awaiting commissioning</span>}
              </div>
            </div>

            {photos.length > 0 && (
              <div className="shots">
                {photos.map((ph, i) => (
                  <button key={ph.k + i} type="button" className="shot" aria-label={`Open photo: ${ph.alt}`} onClick={() => openLb(i)}>
                    <Image src={`/assets/img/wards/${ph.k}-1400.webp`} alt={ph.alt} fill sizes={i === 0 ? '(max-width:640px) 90vw, 22vw' : '(max-width:640px) 30vw, 11vw'} />
                  </button>
                ))}
              </div>
            )}

            {scope !== 'wide' && photoCount({ ward: scope === 'all' ? '' : scope }) > 0 && (
              <p className="shots__more">
                <a className="link" href={photosHref({ ward: scope === 'all' ? '' : scope })}>
                  See all {photoCount({ ward: scope === 'all' ? '' : scope })} photos {scope === 'all' ? 'from Bende' : `from ${scope}`} <ArrowRight />
                </a>
              </p>
            )}

            <div className="filters" role="group" aria-label="Filter by sector">
              <button type="button" className="chip" aria-pressed={activeSector === 'all'} onClick={() => setSector('all')}>All <small>{inWard.length}</small></button>
              {SECTOR_ORDER.filter(k => sectorCounts[k]).map(k => (
                <button key={k} type="button" className="chip" aria-pressed={activeSector === k} onClick={() => setSector(k)}>
                  {SECTOR_LABEL[k]} <small>{sectorCounts[k]}</small>
                </button>
              ))}
            </div>

            <label className="search">
              <span className="sr-only">Search projects</span>
              <Search />
              <input type="search" placeholder="Search a school, road or community" autoComplete="off" value={query} onChange={e => setQuery(e.target.value)} />
            </label>

            <ul className="plist" ref={listRef} key={animKey}>
              {list.length ? list.map((p, i) => (
                <li key={p.n + p.w} style={{ animationDelay: `${Math.min(i, 12) * 25}ms` }}>
                  <span className="ico" title={SECTOR_LABEL[p.s]}><SectorIcon s={p.s} /></span>
                  <div>
                    {p.t}
                    {(p.st !== 'done' || showWard) && (
                      <div className="meta">
                        {p.st === 'ongoing' && <span className="st st--ongoing">Under way</span>}
                        {p.st === 'awaiting' && <span className="st st--awaiting">Awaiting commissioning</span>}
                        {showWard && <span className="wardtag">{p.w}</span>}
                      </div>
                    )}
                  </div>
                </li>
              )) : <li className="empty">No projects match that search. Try another word.</li>}
            </ul>
            <p className="panel__foot">Source: Bende ward-by-ward project register.</p>
          </div>
        </div>
      </div>

      <dialog
        className="lb"
        ref={lbRef}
        aria-label="Photo viewer"
        onClick={e => { if (e.target === lbRef.current) lbRef.current?.close(); }}
        onKeyDown={e => { if (e.key === 'ArrowLeft') stepLb(-1); if (e.key === 'ArrowRight') stepLb(1); }}
      >
        <button className="lb__close" aria-label="Close" onClick={() => lbRef.current?.close()}>×</button>
        <button className="lb__nav lb__prev" aria-label="Previous photo" onClick={() => stepLb(-1)}><ChevronLeft /></button>
        {/* eslint-disable-next-line @next/next/no-img-element -- full-size viewer swaps sources on demand */}
        {lbPhoto && <img src={`/assets/img/wards/${lbPhoto.k}-1400.webp`} alt={lbPhoto.alt} />}
        <button className="lb__nav lb__next" aria-label="Next photo" onClick={() => stepLb(1)}><ChevronRight /></button>
      </dialog>
    </section>
  );
}

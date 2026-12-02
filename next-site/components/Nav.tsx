'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

const LINKS = [
  ['/#record', 'Record'],
  ['/#wards', 'Your ward'],
  ['/photos', 'Photos'],
  ['/#continuity', 'Continuity'],
  ['/#world', 'Bende to the world'],
  ['/#vote', 'How to vote']
] as const;

export default function Nav() {
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const hero = document.querySelector<HTMLElement>('.hero, .phead');
      const hh = hero ? hero.offsetHeight - 80 : 400;
      setSolid(y > hh);
      if (!openRef.current) {
        if (y > lastY + 4 && y > hh + 200) setHidden(true);
        else if (y < lastY - 4) setHidden(false);
      }
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('menu-open', open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <header className={`nav${solid ? ' is-solid' : ''}${hidden ? ' is-hidden' : ''}`} id="nav">
        <div className="wrap nav__in">
          <a className="brand" href="/#top" aria-label="Rt. Hon Benjamin Kalu, back to top">
            <Image className="brand__mark" src="/assets/img/brand-mark.webp" alt="" width={80} height={80} priority />
            <span>RT. HON BENJAMIN KALU<small>Bende Continuity 2027</small></span>
          </a>
          <nav aria-label="Main">
            <ul className="nav__links">
              {LINKS.map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}
            </ul>
          </nav>
          <div className="nav__cta">
            <a className="btn btn--sm" href="/#join">Join the campaign</a>
            <button className="nav__burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(o => !o)}><span /></button>
          </div>
        </div>
      </header>
      <div className={`menu${open ? ' is-open' : ''}`} id="menu" aria-hidden={!open}>
        {LINKS.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
        <a className="btn" href="/#join" onClick={() => setOpen(false)}>Join the campaign</a>
      </div>
    </>
  );
}

'use client';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { CountUp, useInView } from './motion';

/** The page's one scroll-linked moment: the night photo opens out as the section scrolls past. */
export default function Lights() {
  const secRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const [bigRef, bigIn] = useInView<HTMLParagraphElement>();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const sec = secRef.current, media = mediaRef.current;
    if (!sec || !media) return;
    let ticking = false;
    const frame = () => {
      ticking = false;
      const r = sec.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (-r.top / Math.max(1, r.height - window.innerHeight)) * 1.6));
      const e = 1 - Math.pow(1 - p, 2);
      media.style.setProperty('--ci', (14 * (1 - e)).toFixed(2) + '%');
      media.style.setProperty('--cx', (22 * (1 - e)).toFixed(2) + '%');
      media.style.setProperty('--cr', (24 * (1 - e)).toFixed(1) + 'px');
      media.style.setProperty('--cs', (1.15 - 0.15 * e).toFixed(3));
    };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    frame();
    return () => { window.removeEventListener('scroll', req); window.removeEventListener('resize', req); };
  }, []);

  return (
    <section className="lights" id="lights" aria-label="Solar streetlights across Bende" ref={secRef}>
      <div className="lights__stick">
        <div className="lights__media" ref={mediaRef}>
          <Image src="/assets/img/work/ben62-2000.webp" alt="Aerial view at night of a road in Bende lit by solar streetlights" fill sizes="100vw" />
        </div>
        <div className="lights__copy">
          <p className="lights__big" ref={bigRef}><CountUp to={3700} suffix="+" run={bigIn} /></p>
          <p className="lights__line">Solar streetlights in all 13 wards</p>
          <p className="lights__sub">Roads that went dark at sunset now stay lit for traders closing late and students walking home.</p>
        </div>
      </div>
    </section>
  );
}

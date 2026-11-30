'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import Countdown from './Countdown';
import { ArrowRight } from './icons';
import { electionLong } from '@/lib/config';

export default function Hero() {
  const [isIn, setIsIn] = useState(false);
  const figRef = useRef<HTMLDivElement>(null);

  // one orchestrated entrance once the portrait has loaded
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const go = () => requestAnimationFrame(() => requestAnimationFrame(() => setIsIn(true)));
    if (reduce) { setIsIn(true); return; }
    const img = figRef.current?.querySelector('img');
    if (img && !img.complete) {
      img.addEventListener('load', go, { once: true });
      const t = setTimeout(() => setIsIn(true), 1200);
      return () => { img.removeEventListener('load', go); clearTimeout(t); };
    }
    go();
  }, []);

  return (
    <section className={`hero${isIn ? ' is-in' : ''}`} id="top" aria-labelledby="hero-title">
      <div className="hero__ghost" aria-hidden="true">Maka<br />Odinma<br />Bende</div>
      <div className="wrap hero__in">
        <div className="hero__copy">
          <h1 id="hero-title">
            <span className="line"><span>Bende</span></span>
            <span className="line"><span>Continuity</span></span>
            <span className="line"><span className="year">2027 <i>Maka Odinma Bende</i></span></span>
          </h1>
          <p className="hero__sub">
            Rt. Hon. Benjamin Okezie Kalu, Deputy Speaker of the House of Representatives, has delivered <strong>214+ projects across all 13 wards</strong> of Bende. Re-elect him, and finish what we started.
          </p>
          <div className="hero__actions">
            <a className="btn" href="#join">Join the campaign <ArrowRight /></a>
            <a className="btn btn--ghost" href="#wards">See projects in your ward</a>
          </div>
          <div className="hero__meta">
            <Countdown />
            <p className="hero__date"><b>Election day</b><span>{electionLong}</span></p>
            <p className="hero__ballot">
              <Image src="/assets/img/apc.webp" alt="APC logo" width={40} height={40} />
              <span><b>Thumbprint APC</b>on the House of Reps ballot</span>
            </p>
          </div>
        </div>
        <div className="hero__figure" ref={figRef}>
          <Image
            src="/assets/img/portrait/p19.webp"
            alt="Rt. Hon. Benjamin Okezie Kalu in a navy suit and red striped tie"
            width={1400}
            height={1474}
            sizes="(max-width:980px) 100vw, 56vw"
            priority
            quality={85}
          />
        </div>
      </div>
    </section>
  );
}

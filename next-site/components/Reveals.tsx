'use client';
import { useEffect } from 'react';

const fmt = (n: number) => n.toLocaleString('en-NG');

/**
 * Entrance animations for the whole page, driven by attributes in the markup:
 *   data-r="mask"  heading unmasks upwards     data-r="up"   text rises in
 *   data-r="photo" photo opens from its centre  data-r="fade" fades in
 *   data-stagger   children ease in one after another
 *   data-count     a number inside a heading counts up
 * Also draws the timeline line as the journey section scrolls past.
 * Elements that run their own motion in React (the numbers band) carry data-own and are skipped.
 */
export default function Reveals() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $$ = (sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<HTMLElement>(sel));

    const countUp = (el: HTMLElement) => {
      const to = Number(el.getAttribute('data-count')), suf = el.getAttribute('data-suffix') || '';
      if (reduce) { el.textContent = fmt(to) + suf; return; }
      let t0 = 0;
      const step = (t: number) => {
        if (!t0) t0 = t;
        const p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(Math.round(to * e)) + suf;
        if (p < 1) requestAnimationFrame(step);
      };
      el.textContent = '0' + suf;
      requestAnimationFrame(step);
    };
    const enter = (el: HTMLElement) => {
      if (el.hasAttribute('data-stagger')) {
        Array.from(el.children).forEach((c, i) => { (c as HTMLElement).style.transitionDelay = `${i * 80}ms`; });
      }
      el.classList.add('is-in');
      if (el.hasAttribute('data-count')) countUp(el);
      $$('[data-count]', el).forEach(countUp);
    };

    const targets = $$('[data-r],[data-stagger],[data-count]').filter((el) =>
      !el.closest('[data-own]') &&
      !(el.closest('[data-stagger]') && el.hasAttribute('data-count')) &&
      !(el.closest('[data-r="mask"]') && el.hasAttribute('data-count'))
    );

    const cleanups: (() => void)[] = [];
    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-in'));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          enter(en.target as HTMLElement);
          io.unobserve(en.target);
        });
      }, { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
      // a fully clipped box never "intersects", so mask and photo reveals are
      // checked against their own (unclipped) layout box on scroll instead
      let clipped: HTMLElement[] = [];
      targets.forEach((el) => {
        if (/mask|photo/.test(el.getAttribute('data-r') || '')) clipped.push(el);
        else io.observe(el);
      });
      let tick = false;
      const check = () => {
        tick = false;
        const line = innerHeight * 0.9;
        clipped = clipped.filter((el) => {
          const r = el.getBoundingClientRect();
          if (r.top < line && r.bottom > 0) { enter(el); return false; }
          return true;
        });
      };
      const onScroll = () => { if (!tick) { tick = true; requestAnimationFrame(check); } };
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', onScroll);
      check();
      cleanups.push(() => { io.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); });
    }

    // timeline: the gold line draws across and each year fills in
    const tl = document.getElementById('timeline');
    if (tl && tl.parentElement) {
      const wrap = tl.parentElement, items = $$('li', tl);
      let tick = false;
      const frame = () => {
        tick = false;
        const vh = innerHeight, tr = tl.getBoundingClientRect();
        const tp = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - tr.top) / (vh * 0.6)));
        wrap.style.setProperty('--p', tp.toFixed(3));
        items.forEach((li, i) => li.classList.toggle('is-on', tp >= (i + 0.5) / items.length));
      };
      const req = () => { if (!tick) { tick = true; requestAnimationFrame(frame); } };
      addEventListener('scroll', req, { passive: true });
      addEventListener('resize', req);
      frame();
      cleanups.push(() => { removeEventListener('scroll', req); removeEventListener('resize', req); });
    }
    return () => cleanups.forEach((f) => f());
  }, []);
  return null;
}

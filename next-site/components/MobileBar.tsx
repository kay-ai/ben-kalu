'use client';
import { useEffect, useState } from 'react';
import { useTimeLeft } from './Countdown';

/** Phone-only bar: days to go and the main action, hidden on the hero and once the form is in view. */
export default function MobileBar() {
  const t = useTimeLeft();
  const [on, setOn] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const hero = document.querySelector<HTMLElement>('.hero, .phead');
      const join = document.getElementById('join');
      const hh = hero ? hero.offsetHeight - 80 : 400;
      const jr = join?.getBoundingClientRect();
      setOn(window.scrollY > hh * 0.8 && (!jr || jr.top > window.innerHeight * 0.6));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <div className={`mbar${on ? ' is-on' : ''}`} aria-hidden="true">
      <p><b>Vote APC</b>{t ? t.d : '--'} days to go</p>
      <a className="btn btn--sm" href="/#join" tabIndex={-1}>Join the campaign</a>
    </div>
  );
}

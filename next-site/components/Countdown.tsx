'use client';
import { useEffect, useState } from 'react';
import { timeLeft } from '@/lib/config';

/** Days, hours and minutes to election day. Renders "--" on the server and fills in after hydration. */
export function useTimeLeft() {
  const [t, setT] = useState<ReturnType<typeof timeLeft> | null>(null);
  useEffect(() => {
    const tick = () => setT(timeLeft());
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export default function Countdown() {
  const t = useTimeLeft();
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <div className="count" aria-live="off">
      <div className="count__cell"><span className="count__num">{t ? t.d : '--'}</span><span className="count__lab">Days</span></div>
      <div className="count__cell"><span className="count__num">{t ? pad(t.h) : '--'}</span><span className="count__lab">Hrs</span></div>
      <div className="count__cell"><span className="count__num">{t ? pad(t.m) : '--'}</span><span className="count__lab">Min</span></div>
    </div>
  );
}

'use client';
/* Shared state between the record tiles and the ward explorer: which ward (scope) and sector are open. */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Scope } from '@/lib/data';

type Explorer = {
  scope: Scope;
  sector: string;
  setScope: (s: Scope) => void;
  setSector: (s: string) => void;
  /** open the explorer on one sector across all of Bende and scroll to it */
  openSector: (s: string) => void;
};

const Ctx = createContext<Explorer | null>(null);

export function ExplorerProvider({ children }: { children: ReactNode }) {
  const [scope, setScope] = useState<Scope>('Bende');
  const [sector, setSector] = useState('all');
  const openSector = useCallback((s: string) => {
    setSector(s);
    setScope('all');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('wards')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }, []);
  const value = useMemo(() => ({ scope, sector, setScope, setSector, openSector }), [scope, sector, openSector]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useExplorer() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useExplorer must be used inside <ExplorerProvider>');
  return v;
}

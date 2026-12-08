import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { loadCatalog, seedCatalog } from './data';
import type { Catalog } from './types';

interface Ctx { catalog: Catalog | null; loading: boolean }
const C = createContext<Ctx>({ catalog: null, loading: true });

export function CatalogProvider({ children }: { children: ReactNode }) {
  // Render the bundled catalogue immediately, then replace it with Supabase
  // data when it arrives. This avoids an empty/loading flash on first paint
  // (including empty homepage search suggestions) while keeping live data.
  const [catalog, setCatalog] = useState<Catalog | null>(() => seedCatalog());
  // `loading` stays true until the live catalogue arrives, even though the
  // seed renders immediately. Pages use it to avoid flashing "not found" or a
  // stale service count for content added after the seed was bundled.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    loadCatalog().then((c) => { if (alive) { setCatalog(c); setReady(true); } });
    return () => { alive = false; };
  }, []);
  return <C.Provider value={{ catalog, loading: !ready }}>{children}</C.Provider>;
}

export const useCatalog = () => useContext(C);

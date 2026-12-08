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
  useEffect(() => {
    let alive = true;
    loadCatalog().then((c) => alive && setCatalog(c));
    return () => { alive = false; };
  }, []);
  return <C.Provider value={{ catalog, loading: !catalog }}>{children}</C.Provider>;
}

export const useCatalog = () => useContext(C);

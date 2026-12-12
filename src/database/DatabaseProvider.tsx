import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';

import { getDatabase } from './client';

type DatabaseState = { ready: boolean; error: string | null };
const DatabaseContext = createContext<DatabaseState>({ ready: false, error: null });

export function DatabaseProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<DatabaseState>({ ready: false, error: null });
  useEffect(() => {
    let active = true;
    getDatabase().then(
      () => { if (active) setState({ ready: true, error: null }); },
      () => { if (active) setState({ ready: false, error: 'The local database could not be opened.' }); },
    );
    return () => { active = false; };
  }, []);
  return <DatabaseContext.Provider value={state}>{children}</DatabaseContext.Provider>;
}

export function useDatabaseState() {
  return useContext(DatabaseContext);
}

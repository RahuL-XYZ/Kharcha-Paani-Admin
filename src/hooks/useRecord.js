import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../features/auth/useAuth';

export function useRecord(fetchRecord, id) {
  const { isFirebaseConfigured } = useAuth();
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState(null);
  const pending = useRef(null);

  useEffect(() => {
    if (!id || !isFirebaseConfigured) return;
    let current = true;
    const identity = { fetchRecord, id, revision };
    const existing = pending.current;
    if (!existing || existing.id !== id || existing.fetchRecord !== fetchRecord || existing.revision !== revision) {
      pending.current = { ...identity, promise: fetchRecord(id) };
    }
    pending.current.promise.then((data) => {
      if (current) setState({ ...identity, data });
    }).catch(() => {
      if (current) setState({ ...identity, error: true });
    });
    return () => { current = false; };
  }, [fetchRecord, id, isFirebaseConfigured, revision]);

  const latest = state?.id === id && state?.revision === revision && state?.fetchRecord === fetchRecord;
  return {
    configured: isFirebaseConfigured,
    loading: Boolean(id && isFirebaseConfigured && !latest),
    data: latest ? state.data : undefined,
    error: latest && state.error,
    retry: () => setRevision((value) => value + 1),
  };
}

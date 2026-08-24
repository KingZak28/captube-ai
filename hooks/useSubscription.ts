import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../lib/auth-context';
import { checkProAccess, initPurchases } from '../lib/purchases';

export function useSubscription() {
  const { user } = useAuth();
  const [isPro, setIsPro] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) {
      setIsPro(false);
      setLoading(false);
      return;
    }

    try {
      await initPurchases(user.id);
      const pro = await checkProAccess();
      setIsPro(pro);
    } catch {
      setIsPro(false);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { isPro, loading, refresh };
}

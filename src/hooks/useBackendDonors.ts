import { useEffect, useState } from 'react';
import { loadDonors, type Donor } from '../api/donors';

export function useBackendDonors() {
  const [backendDonors, setBackendDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadDonors()
      .then((data) => {
        if (!active) return;
        console.log(data);
        setBackendDonors(data);
      })
      .catch((err: unknown) => {
        if (!active) return;
        console.error(err);
        setError(err instanceof Error ? err.message : 'Failed to load donors');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { backendDonors, loading, error };
}

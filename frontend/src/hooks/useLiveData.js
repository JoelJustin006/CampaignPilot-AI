import { useEffect, useState } from 'react';
import { useDataContext } from '../context/DataContext';

export function useLiveQuery(fetcher, deps = []) {
  const { selectedDatasetId, selectedRunId, refreshTick } = useDataContext();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!selectedDatasetId) {
      setData(null);
      setLoading(false);
      return undefined;
    }
    const controller = new AbortController();
    let active = true;
    setData(null);
    setLoading(true);
    setError(null);

    fetcher({
      datasetId: selectedDatasetId,
      runId: selectedRunId,
      signal: controller.signal,
    })
      .then((res) => {
        if (!active) return;
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        if (!active || err.name === 'CanceledError' || err.name === 'AbortError') return;
        setError(err.message);
        setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedDatasetId, selectedRunId, refreshTick, ...deps]);

  return { data, loading, error };
}

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { listAgentRuns, listDatasets, listEvaluationRuns } from '../services/api';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [datasets, setDatasets] = useState([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState('');
  const [agentRuns, setAgentRuns] = useState([]);
  const [selectedRunId, setSelectedRunId] = useState('');
  const [evalRuns, setEvalRuns] = useState([]);
  const [refreshTick, setRefreshTick] = useState(0);
  const [loadingContext, setLoadingContext] = useState(true);

  const refreshDataContext = useCallback(async () => {
    setLoadingContext(true);
    try {
      const [ds, runs, evals] = await Promise.all([
        listDatasets().catch(() => []),
        listAgentRuns().catch(() => []),
        listEvaluationRuns().catch(() => []),
      ]);
      setDatasets(ds);
      setAgentRuns(runs);
      setEvalRuns(evals);

      setSelectedDatasetId((prev) => {
        if (prev && ds.some((d) => d.id === prev)) return prev;
        const preferred = ds.find((d) => d.id === 'ds-challenge-500') || ds[0];
        return preferred ? preferred.id : '';
      });

      const completedRuns = runs.filter((r) => r.status === 'completed');
      setSelectedRunId((prev) => {
        if (prev && completedRuns.some((r) => r.id === prev)) return prev;
        return completedRuns[0]?.id || '';
      });

      setRefreshTick((t) => t + 1);
    } finally {
      setLoadingContext(false);
    }
  }, []);

  useEffect(() => {
    refreshDataContext();
  }, [refreshDataContext]);

  const completedRunsForDataset = agentRuns.filter(
    (r) => r.status === 'completed' && (!selectedDatasetId || r.dataset_id === selectedDatasetId)
  );

  // Keep selectedRunId aligned if user switches dataset
  useEffect(() => {
    if (!selectedDatasetId) return;
    const valid = completedRunsForDataset.some((r) => r.id === selectedRunId);
    if (!valid) {
      setSelectedRunId(completedRunsForDataset[0]?.id || '');
    }
  }, [selectedDatasetId, agentRuns]);

  const selectedDataset = datasets.find((d) => d.id === selectedDatasetId) || null;
  const selectedRun = agentRuns.find((r) => r.id === selectedRunId) || null;
  const latestEvalForRun =
    evalRuns.find((e) => e.agent_run_id === selectedRunId && e.status === 'completed') || null;

  return (
    <DataContext.Provider
      value={{
        datasets,
        selectedDatasetId,
        setSelectedDatasetId,
        selectedDataset,
        agentRuns,
        completedRunsForDataset,
        selectedRunId,
        setSelectedRunId,
        selectedRun,
        evalRuns,
        latestEvalForRun,
        loadingContext,
        refreshTick,
        refreshDataContext,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useDataContext() {
  return useContext(DataContext);
}

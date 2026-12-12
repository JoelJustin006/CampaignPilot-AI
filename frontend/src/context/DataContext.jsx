import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { listAgentRuns, listDatasets, listEvaluationRuns } from '../services/api';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [datasets, setDatasets] = useState([]);
  const [selectedDatasetId, setSelectedDatasetIdState] = useState('');
  const [agentRuns, setAgentRuns] = useState([]);
  const [selectedRunIdState, setSelectedRunIdState] = useState('');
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

      setSelectedDatasetIdState((prev) => {
        if (prev && ds.some((d) => d.id === prev)) return prev;
        const preferred = ds.find((d) => d.id === 'ds-challenge-500') || ds[0];
        return preferred ? preferred.id : '';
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

  // Synchronous compatibility guarantee: never expose a runId belonging to another dataset
  const selectedRunId = completedRunsForDataset.some((r) => r.id === selectedRunIdState)
    ? selectedRunIdState
    : completedRunsForDataset[0]?.id || '';

  const setSelectedDatasetId = useCallback(
    (nextDatasetId) => {
      setSelectedDatasetIdState(nextDatasetId);
      const nextRuns = agentRuns.filter(
        (r) => r.status === 'completed' && r.dataset_id === nextDatasetId
      );
      setSelectedRunIdState(nextRuns[0]?.id || '');
    },
    [agentRuns]
  );

  const setSelectedRunId = useCallback(
    (nextRunId) => {
      if (!nextRunId || completedRunsForDataset.some((r) => r.id === nextRunId)) {
        setSelectedRunIdState(nextRunId);
      }
    },
    [completedRunsForDataset]
  );

  const selectedDataset = datasets.find((d) => d.id === selectedDatasetId) || null;
  const selectedRun = completedRunsForDataset.find((r) => r.id === selectedRunId) || null;
  const latestEvalForRun =
    evalRuns.find(
      (e) =>
        e.agent_run_id === selectedRunId &&
        e.dataset_id === selectedDatasetId &&
        e.status === 'completed'
    ) || null;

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

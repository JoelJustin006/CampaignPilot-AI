import api from './api';

export async function fetchCampaigns({ datasetId, runId, signal } = {}) {
  const { data } = await api.get('/campaigns', {
    params: { dataset_id: datasetId || undefined, run_id: runId || undefined },
    signal,
  });
  return data;
}

export async function fetchCampaignDetail(campaignId, { datasetId, runId, signal } = {}) {
  const { data } = await api.get(`/campaigns/${encodeURIComponent(campaignId)}`, {
    params: { dataset_id: datasetId || undefined, run_id: runId || undefined },
    signal,
  });
  return data;
}

export async function fetchAnalytics({ datasetId, runId, signal } = {}) {
  const { data } = await api.get('/analytics', {
    params: { dataset_id: datasetId || undefined, run_id: runId || undefined },
    signal,
  });
  return data;
}

export async function fetchCreatives({ datasetId, runId, signal } = {}) {
  const { data } = await api.get('/creatives', {
    params: { dataset_id: datasetId || undefined, run_id: runId || undefined },
    signal,
  });
  return data;
}

export async function fetchExperiments({ datasetId, runId, signal } = {}) {
  const { data } = await api.get('/experiments', {
    params: { dataset_id: datasetId || undefined, run_id: runId || undefined },
    signal,
  });
  return data;
}

export async function fetchRecommendations({ datasetId, runId, signal } = {}) {
  const { data } = await api.get('/recommendations', {
    params: { dataset_id: datasetId || undefined, run_id: runId || undefined },
    signal,
  });
  return data;
}

export async function fetchOperationalReport({ datasetId, runId, evalId, signal } = {}) {
  const { data } = await api.get('/reports', {
    params: {
      dataset_id: datasetId || undefined,
      run_id: runId || undefined,
      eval_id: evalId || undefined,
    },
    signal,
  });
  return data;
}

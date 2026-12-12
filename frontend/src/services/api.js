import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('cp_auth_token') : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Unable to reach the CampaignPilot AI backend.';
    const err = new Error(message);
    err.status = error?.response?.status;
    return Promise.reject(err);
  }
);

export async function loginUser({ email, password }) {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
}

export async function registerUser({ full_name, email, password }) {
  const { data } = await api.post('/auth/register', { full_name, email, password });
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.user;
}

export async function logoutUser() {
  const { data } = await api.post('/auth/logout');
  return data;
}

export async function checkBackendHealth() {
  try {
    const { data } = await api.get('/health');
    return { connected: data?.status === 'ok', data, error: null };
  } catch (err) {
    return { connected: false, data: null, error: err.message };
  }
}

export async function getAgentHealth() {
  const { data } = await api.get('/agent/health');
  return data;
}

export async function listDatasets() {
  const { data } = await api.get('/datasets');
  return data.datasets || [];
}

export async function uploadDatasetCsv(formData) {
  const { data } = await api.post('/datasets/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function startAgentRun(datasetId, runAsync = true) {
  const { data } = await api.post('/agent/run', { dataset_id: datasetId, async: runAsync });
  return data;
}

export async function listAgentRuns() {
  const { data } = await api.get('/agent/runs');
  return data.runs || [];
}

export async function getAgentRun(runId) {
  const { data } = await api.get(`/agent/runs/${runId}`);
  return data;
}

export async function listAgentRunCases(runId, { q = '', limit = 100, offset = 0 } = {}) {
  const { data } = await api.get(`/agent/runs/${runId}/cases`, {
    params: { q, limit, offset },
  });
  return data;
}

export async function startEvaluationRun(agentRunId, runAsync = true) {
  const { data } = await api.post('/evaluation/run', {
    agent_run_id: agentRunId,
    async: runAsync,
  });
  return data;
}

export async function listEvaluationRuns() {
  const { data } = await api.get('/evaluation/runs');
  return data.runs || [];
}

export async function getEvaluationRun(evalId, verdict = '') {
  const { data } = await api.get(`/evaluation/runs/${evalId}`, {
    params: verdict ? { verdict } : {},
  });
  return data;
}

export async function getEvaluationReport(evalId) {
  const { data } = await api.get(`/evaluation/runs/${evalId}/report`);
  return data;
}

export function getOutputCsvDownloadUrl(runId) {
  const base = import.meta.env.VITE_API_BASE_URL || '/api';
  return `${base}/exports/output/${runId}`;
}

export default api;

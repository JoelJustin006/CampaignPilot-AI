import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Unable to reach the CampaignPilot AI backend.';
    return Promise.reject(new Error(message));
  }
);

export async function checkBackendHealth() {
  try {
    const { data } = await api.get('/health');
    return { connected: data?.status === 'ok', data, error: null };
  } catch (err) {
    return { connected: false, data: null, error: err.message };
  }
}

export default api;

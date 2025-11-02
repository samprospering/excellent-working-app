import axios from 'axios';

let accessToken: string | null = null;
export function setAccessToken(token: string | null) {
  accessToken = token;
}
export function getAccessToken() {
  return accessToken;
}

const baseURL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://localhost:4000/api';

export const api = axios.create({
  baseURL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers = config.headers || {};
    (config.headers as any).Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

let isRefreshing = false;
let pendingRequests: Array<() => void> = [];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      if (isRefreshing) {
        await new Promise<void>((resolve) => pendingRequests.push(resolve));
      } else {
        try {
          isRefreshing = true;
          const r = await api.post('/auth/refresh');
          setAccessToken(r.data.accessToken);
          pendingRequests.forEach((fn) => fn());
        } catch (e) {
          pendingRequests.forEach((fn) => fn());
          throw error;
        } finally {
          isRefreshing = false;
          pendingRequests = [];
        }
      }
      if (accessToken) {
        original.headers = original.headers || {};
        original.headers.Authorization = `Bearer ${accessToken}`;
      }
      return api(original);
    }
    return Promise.reject(error);
  },
);

export default api;

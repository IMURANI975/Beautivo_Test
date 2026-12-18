import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let refreshPromise = null;

function clearStoredSession() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('beautivoUser');
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const errorCode = error.response?.data?.error?.code;
    const skipRefresh = ['/auth/login', '/auth/register', '/auth/refresh'].some((path) =>
      original?.url?.includes(path),
    );

    if (errorCode === 'EMAIL_VERIFICATION_REQUIRED') {
      clearStoredSession();
      window.dispatchEvent(new Event('beautivo:session-expired'));
    }

    // Access tokens are short-lived (15m). When one expires, rotate the
    // refresh cookie and retry the original request exactly once. Auth entry
    // points themselves must not trigger another refresh attempt.
    if (status === 401 && original && !original._retry && !skipRefresh) {
      original._retry = true;

      try {
        refreshPromise = refreshPromise || api.post('/auth/refresh');
        const { data } = await refreshPromise;
        refreshPromise = null;

        const token = data.data.accessToken;
        localStorage.setItem('accessToken', token);
        original.headers = original.headers || {};
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      } catch {
        refreshPromise = null;
        clearStoredSession();
        window.dispatchEvent(new Event('beautivo:session-expired'));
      }
    }

    const message = error.response?.data?.error?.message || error.message || 'Request failed';
    const wrapped = new Error(message);
    wrapped.status = status;
    wrapped.code = errorCode;
    return Promise.reject(wrapped);
  },
);

export default api;

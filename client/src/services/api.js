import axios from 'axios';
const API = import.meta.env.VITE_API_URL;

if (!API) {
  throw new Error('VITE_API_URL is missing in .env');
}

const api = axios.create({
  baseURL: API,
  headers: { 'Content-Type': 'application/json' },
});

// Attach the JWT automatically if the user is logged in
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Turn backend errors into a readable Error message
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data;
    const detail = Array.isArray(data?.detail)
      ? data.detail.map((d) => d.msg).join(', ')
      : data?.detail;

    return Promise.reject(
      new Error(detail || data?.message || error.message || 'Request failed')
    );
  }
);

export default api;
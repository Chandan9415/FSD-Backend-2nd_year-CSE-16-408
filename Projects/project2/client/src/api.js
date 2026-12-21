import axios from 'axios';

// All requests go to your Express backend (set VITE_API_URL in .env)
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

// Attach the JWT to every request
api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// If the token is expired/invalid, send the user back to login
api.interceptors.response.use((r) => r, (err) => {
  if (err.response?.status === 401 && !window.location.pathname.startsWith('/login')) {
    localStorage.clear();
    window.location.href = '/login';
  }
  return Promise.reject(err);
});

export const errMsg = (e) => e.response?.data?.message || e.message || 'Something went wrong';
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : '-');
export const fmtTime = (d) => (d ? new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-');
export const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
export default api;

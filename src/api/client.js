import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

// Attach the JWT to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sahulat_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired/invalid token logs the user out.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('sahulat_token')) {
      localStorage.removeItem('sahulat_token');
      window.dispatchEvent(new Event('sahulat:logout'));
    }
    return Promise.reject(err);
  }
);

export const errMsg = (err) => err.response?.data?.message || (err.request ? 'Cannot reach the server. Check your connection.' : 'Something went wrong');

// Downloads a file endpoint (PDF/CSV) with the auth header.
export async function download(url, params, filename) {
  const res = await api.get(url, { params, responseType: 'blob' });
  const href = URL.createObjectURL(res.data);
  const a = document.createElement('a');
  a.href = href; a.download = filename; a.click();
  URL.revokeObjectURL(href);
}

export default api;

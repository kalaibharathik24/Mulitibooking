import axios from "axios";
const rawBase = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/").trim();
const baseURL = rawBase.endsWith("/") ? rawBase : `${rawBase}/`;
const api = axios.create({ baseURL });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("ws_access");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use((response) => response, async (error) => {
  const original = error.config;
  if (error.response?.status === 401 && !original?._retry && localStorage.getItem("ws_refresh")) {
    original._retry = true;
    try {
      const { data } = await axios.post(`${api.defaults.baseURL}auth/refresh/`, { refresh: localStorage.getItem("ws_refresh") });
      localStorage.setItem("ws_access", data.access);
      original.headers.Authorization = `Bearer ${data.access}`;
      return api(original);
    } catch { localStorage.removeItem("ws_access"); localStorage.removeItem("ws_refresh"); }
  }
  return Promise.reject(error);
});
export default api;

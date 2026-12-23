import axios from "axios";

// Only the Vite dev server proxies /api. Apache serves the built app directly.
export const baseURL = import.meta.env.DEV
  ? "/api"
  : (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_BASE_URL).replace(/\/+$/, "");

export const apiHeaders = /^https?:\/\/[^/]+\.ngrok-free\.(app|dev)(\/|$)/i.test(baseURL)
  ? { "ngrok-skip-browser-warning": "true" }
  : {};

const Axios = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
    ...apiHeaders,
  },
  timeout: 60000,
});

export default Axios;

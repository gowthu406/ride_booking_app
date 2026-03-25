import axios from 'axios';
import { API_GATEWAY_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_GATEWAY_URL,
  timeout: 10000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('rb_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

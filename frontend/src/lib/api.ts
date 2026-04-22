import axios from 'axios';
import { storage } from './storage';

export const api = axios.create({
  baseURL: 'https://localhost:7156/api',
});

api.interceptors.request.use((config) => {
  const token = storage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

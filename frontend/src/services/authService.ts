import { api } from '../lib/api';
import { storage } from '../lib/storage';
import type { LoginCredentials, LoginResponse } from '../types';

export async function loginRequest(credentials: LoginCredentials) {
  const { data } = await api.post<LoginResponse>('/Auth/login', credentials);
  storage.setToken(data.accessToken);
  storage.setRole(data.role);
  return data;
}

export function logoutRequest() {
  storage.clearAuth();
}

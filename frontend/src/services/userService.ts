import { api } from '../lib/api';
import type { User } from '../types';

export async function fetchUsers() {
  const { data } = await api.get<User[]>('/Users');
  return data;
}

export const createUserRequest = (payload: { username: string; password: string; role: string; isActive: boolean }) =>
  api.post('/Users', payload);

export const updateUserRequest = (id: number, payload: { role: string; isActive: boolean }) =>
  api.put(`/Users/${id}`, payload);

export const changeUserPasswordRequest = (id: number, newPassword: string) =>
  api.post(`/Users/${id}/change-password`, { newPassword });

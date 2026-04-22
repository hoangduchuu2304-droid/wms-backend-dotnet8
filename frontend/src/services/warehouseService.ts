import { api } from '../lib/api';
import type { Warehouse } from '../types';

export async function fetchWarehouses() {
  const { data } = await api.get<Warehouse[]>('/Warehouses');
  return data;
}

export async function getWarehouseByIdRequest(id: number) {
  const { data } = await api.get<Warehouse>(`/Warehouses/${id}`);
  return data;
}

export async function createWarehouseRequest(payload: {
  code: string;
  name: string;
  address: string;
  isActive: boolean;
}) {
  const { data } = await api.post<Warehouse>('/Warehouses', payload);
  return data;
}

export async function updateWarehouseRequest(
  id: number,
  payload: {
    code: string;
    name: string;
    address: string;
    isActive: boolean;
  },
) {
  const { data } = await api.put<Warehouse>(`/Warehouses/${id}`, payload);
  return data;
}
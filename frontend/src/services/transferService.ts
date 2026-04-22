import { api } from '../lib/api';
import type { TransferOrder, PagedResult } from '../types';

type TransferCreatePayload = {
  orderNumber: string;
  fromWarehouseId: number;
  toWarehouseId: number;
  lines: Array<{
    productId: number;
    quantity: number;
  }>;
};

export async function fetchTransferOrders() {
  const { data } = await api.get<PagedResult<TransferOrder>>('/TransferOrders?page=1&pageSize=20');
  return data.items;
}

export async function getTransferByIdRequest(id: number) {
  const { data } = await api.get<TransferOrder>(`/TransferOrders/${id}`);
  return data;
}

export async function createTransferRequest(payload: TransferCreatePayload) {
  const { data } = await api.post<TransferOrder>('/TransferOrders', payload);
  return data;
}

export async function confirmTransferRequest(id: number) {
  const { data } = await api.post<TransferOrder>(`/TransferOrders/${id}/confirm`, {});
  return data;
}

export async function shipTransferRequest(id: number) {
  const { data } = await api.post<TransferOrder>(`/TransferOrders/${id}/ship`, {});
  return data;
}

export async function completeTransferRequest(id: number) {
  const { data } = await api.post<TransferOrder>(`/TransferOrders/${id}/complete`, {});
  return data;
}

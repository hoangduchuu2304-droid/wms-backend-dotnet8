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
  const normalizedPayload: TransferCreatePayload = {
    orderNumber: payload.orderNumber,
    fromWarehouseId: payload.fromWarehouseId,
    toWarehouseId: payload.toWarehouseId,
    lines: payload.lines.map((line) => ({
      productId: line.productId,
      quantity: line.quantity,
    })),
  };

  const { data } = await api.post<TransferOrder>('/TransferOrders', normalizedPayload);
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

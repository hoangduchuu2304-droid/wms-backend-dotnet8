import { api } from '../lib/api';
import type { OutboundOrder } from '../types';

type OutboundCreatePayload = {
  orderNumber: string;
  warehouseId: number;
  requiredShipDate: string | null;
  lines: Array<{
    productId: number;
    requestedQty: number;
  }>;
};

export async function fetchOutboundOrders() {
  const { data } = await api.get<OutboundOrder[]>('/OutboundOrders');
  return data;
}

export async function getOutboundByIdRequest(id: number) {
  const { data } = await api.get<OutboundOrder>(`/OutboundOrders/${id}`);
  return data;
}

export async function createOutboundRequest(payload: OutboundCreatePayload) {
  const { data } = await api.post<OutboundOrder>('/OutboundOrders', payload);
  return data;
}

export async function confirmOutboundRequest(id: number) {
  const { data } = await api.post<OutboundOrder>(`/OutboundOrders/${id}/confirm`, {});
  return data;
}

export async function allocateOutboundRequest(id: number) {
  const { data } = await api.post<OutboundOrder>(`/OutboundOrders/${id}/allocate`, {});
  return data;
}

export async function shipOutboundRequest(id: number) {
  const { data } = await api.post<OutboundOrder>(`/OutboundOrders/${id}/ship`, {});
  return data;
}

export async function completeOutboundRequest(id: number) {
  const { data } = await api.post<OutboundOrder>(`/OutboundOrders/${id}/complete`, {});
  return data;
}

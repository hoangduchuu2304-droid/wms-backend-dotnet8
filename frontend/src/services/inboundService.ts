import { api } from '../lib/api';
import type { InboundOrder } from '../types';

type InboundLinePayload = {
  productId: number;
  orderedQty: number;
  batchId?: number | null;
  condition?: number;
};

type InboundCreatePayload = {
  orderNumber: string;
  warehouseId: number;
  partnerId?: number | null;
  expectedDate?: string | null;
  lines: InboundLinePayload[];
};

export const fetchInboundOrders = async () => {
  const res = await api.get<InboundOrder[]>('/InboundOrders');
  return res.data;
};

export const getInboundByIdRequest = async (id: number) => {
  const res = await api.get<InboundOrder>(`/InboundOrders/${id}`);
  return res.data;
};

export const createInboundRequest = async (payload: InboundCreatePayload) => {
  const normalizedPayload: InboundCreatePayload = {
    orderNumber: payload.orderNumber,
    warehouseId: payload.warehouseId,
    partnerId: payload.partnerId ?? null,
    expectedDate: payload.expectedDate ?? null,
    lines: payload.lines.map((line) => ({
      productId: line.productId,
      orderedQty: line.orderedQty,
      batchId: line.batchId ?? null,
      condition: line.condition ?? 0,
    })),
  };

  const res = await api.post<InboundOrder>('/InboundOrders', normalizedPayload);
  return res.data;
};

export const confirmInboundRequest = async (id: number) => {
  const res = await api.post<InboundOrder>(`/InboundOrders/${id}/confirm`, {});
  return res.data;
};

export const receiveInboundRequest = async (id: number) => {
  const res = await api.post<InboundOrder>(`/InboundOrders/${id}/receive`, {});
  return res.data;
};

export const completeInboundRequest = async (id: number) => {
  const res = await api.post<InboundOrder>(`/InboundOrders/${id}/complete`, {});
  return res.data;
};
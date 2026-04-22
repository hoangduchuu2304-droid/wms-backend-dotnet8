import { api } from '../lib/api';
import type { AdjustmentDocument, PagedResult } from '../types';

type AdjustmentCreatePayload = {
  documentNumber: string;
  warehouseId: number;
  reasonCodeId: number | null;
  lines: Array<{
    inventoryItemId: number;
    quantityDelta: number;
  }>;
};

export async function fetchAdjustmentDocuments() {
  const { data } = await api.get<PagedResult<AdjustmentDocument>>('/AdjustmentDocuments?page=1&pageSize=20');
  return data.items;
}

export async function getAdjustmentByIdRequest(id: number) {
  const { data } = await api.get<AdjustmentDocument>(`/AdjustmentDocuments/${id}`);
  return data;
}

export async function createAdjustmentRequest(payload: AdjustmentCreatePayload) {
  const { data } = await api.post<AdjustmentDocument>('/AdjustmentDocuments', payload);
  return data;
}

export async function approveAdjustmentRequest(id: number) {
  const { data } = await api.post<AdjustmentDocument>(`/AdjustmentDocuments/${id}/approve`, {});
  return data;
}

export async function completeAdjustmentRequest(id: number) {
  const { data } = await api.post<AdjustmentDocument>(`/AdjustmentDocuments/${id}/complete`, {});
  return data;
}

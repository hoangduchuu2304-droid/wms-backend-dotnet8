import { api } from '../lib/api';
import type { InventoryItem, PagedResult } from '../types';

export const fetchInventoryRequest = (page = 1, pageSize = 20) =>
  api.get<PagedResult<InventoryItem>>(`/InventoryItems?page=${page}&pageSize=${pageSize}`);

export const getInventoryByIdRequest = (id: number) =>
  api.get<InventoryItem>(`/InventoryItems/${id}`).then(res => res.data);

export const createInventoryRequest = (payload: {
  productId: number;
  locationId: number;
  batchId?: number | null;
  quantity: number;
  reservedQuantity: number;
}) => api.post('/InventoryItems', payload);
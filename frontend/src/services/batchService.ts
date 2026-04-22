import { api } from '../lib/api';
import type { Batch } from '../types';

export const fetchBatches = async (): Promise<Batch[]> => {
  const res = await api.get<Batch[]>('/Batches');
  return res.data;
};

export const getBatchByIdRequest = async (id: number): Promise<Batch> => {
  const res = await api.get<Batch>(`/Batches/${id}`);
  return res.data;
};

export const createBatchRequest = (payload: {
  productId: number;
  batchNumber: string;
  manufactureDate: string | null;
  expiryDate: string | null;
}) => api.post('/Batches', payload);

export const updateBatchRequest = (
  id: number,
  payload: {
    productId: number;
    batchNumber: string;
    manufactureDate: string | null;
    expiryDate: string | null;
  },
) => api.put(`/Batches/${id}`, payload);
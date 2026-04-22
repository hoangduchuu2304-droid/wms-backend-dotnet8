import { api } from '../lib/api';
import type { Batch } from '../types';

export const fetchInboundOrders = async () => {
  const res = await api.get('/InboundOrders');
  return res.data;
};

export const getInboundByIdRequest = async (id: number) => {
  const res = await api.get(`/InboundOrders/${id}`);
  return res.data;
};

export const createInboundRequest = async (payload: any) => {
  const res = await api.post('/InboundOrders', payload);
  return res.data;
};

export const confirmInboundRequest = async (id: number) => {
  const res = await api.post(`/InboundOrders/${id}/confirm`);
  return res.data;
};

export const receiveInboundRequest = async (id: number) => {
  const res = await api.post(`/InboundOrders/${id}/receive`);
  return res.data;
};

export const completeInboundRequest = async (id: number) => {
  const res = await api.post(`/InboundOrders/${id}/complete`);
  return res.data;
};
import { api } from '../lib/api';
import type { User } from '../types';

export const getProducts = () => api.get("/Product");

export const getProductById = (id: number) =>
  api.get(`/Product/${id}`);

export const createProduct = (payload: any) =>
  api.post("/Product", payload);

export const updateProduct = (id: number, payload: any) =>
  api.put(`/Product/${id}`, payload);

export const deleteProduct = (id: number) =>
  api.delete(`/Product/${id}`);
import { api } from '../lib/api';
import type { Location } from '../types';

export const fetchLocations = () =>
  api.get<Location[]>('/Locations');

export const getLocationByIdRequest = (id: number) =>
  api.get<Location>(`/Locations/${id}`);

export const createLocationRequest = (payload: {
  warehouseId: number;
  zoneCode: string;
  aisleCode: string;
  rackCode: string;
  levelCode: string;
  binCode: string;
  isBlocked: boolean;
}) => api.post('/Locations', payload);

export const updateLocationRequest = (
  id: number,
  payload: {
    warehouseId: number;
    zoneCode: string;
    aisleCode: string;
    rackCode: string;
    levelCode: string;
    binCode: string;
    isBlocked: boolean;
  }
) => api.put(`/Locations/${id}`, payload);
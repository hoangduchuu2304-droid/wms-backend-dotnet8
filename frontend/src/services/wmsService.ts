import axios from 'axios';
import { api } from '../lib/api';
import type {
  AdjustmentDocument,
  Batch,
  DashboardData,
  InboundOrder,
  InventoryItem,
  InventoryKpi,
  Location,
  OutboundOrder,
  PagedResult,
  Product,
  TransferOrder,
  Warehouse,
} from '../types';

const emptyInventory: PagedResult<InventoryItem> = { page: 1, pageSize: 50, totalCount: 0, items: [] };
const emptyTransfer: PagedResult<TransferOrder> = { page: 1, pageSize: 20, totalCount: 0, items: [] };
const emptyAdjustment: PagedResult<AdjustmentDocument> = { page: 1, pageSize: 20, totalCount: 0, items: [] };

async function safeGet<T>(request: Promise<{ data: T }>, fallback: T): Promise<T> {
  try {
    const response = await request;
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 403) {
      return fallback;
    }
    throw error;
  }
}

export async function fetchDashboardData(): Promise<DashboardData> {
  const [products, warehouses, locations, batches, inventory, inbound, outbound, transfer, adjustment, kpi] = await Promise.all([
    safeGet(api.get<Product[]>('/Product'), []),
    safeGet(api.get<Warehouse[]>('/Warehouses'), []),
    safeGet(api.get<Location[]>('/Locations'), []),
    safeGet(api.get<Batch[]>('/Batches'), []),
    safeGet(api.get<PagedResult<InventoryItem>>('/InventoryItems?page=1&pageSize=50'), emptyInventory),
    safeGet(api.get<InboundOrder[]>('/InboundOrders'), []),
    safeGet(api.get<OutboundOrder[]>('/OutboundOrders'), []),
    safeGet(api.get<PagedResult<TransferOrder>>('/TransferOrders?page=1&pageSize=20'), emptyTransfer),
    safeGet(api.get<PagedResult<AdjustmentDocument>>('/AdjustmentDocuments?page=1&pageSize=20'), emptyAdjustment),
    safeGet<InventoryKpi | null>(api.get<InventoryKpi>('/Kpi/inventory'), null),
  ]);

  return {
    products,
    warehouses,
    locations,
    batches,
    inventory,
    inbound,
    outbound,
    transfer,
    adjustment,
    kpi,
  };
}

export const createProductRequest = (payload: { skuCode: string; name: string; unitOfMeasure: string; isActive?: boolean }) =>
  api.post('/Product', { ...payload, isActive: payload.isActive ?? true });

export const getProductByIdRequest = (id: number) =>
  api.get<Product>(`/Product/${id}`);

export const updateProductRequest = (id: number, payload: { skuCode: string; name: string; unitOfMeasure: string; isActive: boolean }) =>
  api.put(`/Product/${id}`, payload);

export const deleteProductRequest = (id: number) =>
  api.delete(`/Product/${id}`);

export const createWarehouseRequest = (payload: { code: string; name: string; address: string }) =>
  api.post('/Warehouses', { ...payload, isActive: true });

export const createLocationRequest = (payload: { warehouseId: number; zoneCode: string; aisleCode: string; rackCode: string; levelCode: string; binCode: string }) =>
  api.post('/Locations', { ...payload, isBlocked: false });

export const createBatchRequest = (payload: { productId: number; batchNumber: string; manufactureDate: string | null; expiryDate: string | null }) =>
  api.post('/Batches', payload);

export const createInboundRequest = (payload: { orderNumber: string; warehouseId: number; productId: number; batchId: number | null; orderedQty: number }) =>
  api.post('/InboundOrders', {
    orderNumber: payload.orderNumber,
    warehouseId: payload.warehouseId,
    expectedDate: new Date().toISOString(),
    lines: [
      {
        productId: payload.productId,
        orderedQty: payload.orderedQty,
        batchId: payload.batchId,
        condition: 0,
      },
    ],
  });

export const createOutboundRequest = (payload: { orderNumber: string; warehouseId: number; productId: number; requestedQty: number }) =>
  api.post('/OutboundOrders', {
    orderNumber: payload.orderNumber,
    warehouseId: payload.warehouseId,
    requiredShipDate: new Date().toISOString(),
    lines: [
      {
        productId: payload.productId,
        requestedQty: payload.requestedQty,
      },
    ],
  });

export const createTransferRequest = (payload: { orderNumber: string; fromWarehouseId: number; toWarehouseId: number; productId: number; quantity: number }) =>
  api.post('/TransferOrders', {
    orderNumber: payload.orderNumber,
    fromWarehouseId: payload.fromWarehouseId,
    toWarehouseId: payload.toWarehouseId,
    lines: [
      {
        productId: payload.productId,
        quantity: payload.quantity,
      },
    ],
  });

export const createAdjustmentRequest = (payload: { documentNumber: string; warehouseId: number; inventoryItemId: number; quantityDelta: number }) =>
  api.post('/AdjustmentDocuments', {
    documentNumber: payload.documentNumber,
    warehouseId: payload.warehouseId,
    reasonCodeId: null,
    lines: [
      {
        inventoryItemId: payload.inventoryItemId,
        quantityDelta: payload.quantityDelta,
      },
    ],
  });

export const executeWorkflowAction = (url: string) => api.post(url, {});

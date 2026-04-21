import { api } from '../lib/api';
import type {
  AdjustmentDocument,
  Batch,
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

export async function fetchDashboardData() {
  const [products, warehouses, locations, batches, inventory, inbound, outbound, transfer, adjustment, kpi] = await Promise.all([
    api.get<Product[]>('/Product'),
    api.get<Warehouse[]>('/Warehouses'),
    api.get<Location[]>('/Locations'),
    api.get<Batch[]>('/Batches'),
    api.get<PagedResult<InventoryItem>>('/InventoryItems?page=1&pageSize=50'),
    api.get<InboundOrder[]>('/InboundOrders'),
    api.get<OutboundOrder[]>('/OutboundOrders'),
    api.get<PagedResult<TransferOrder>>('/TransferOrders?page=1&pageSize=20'),
    api.get<PagedResult<AdjustmentDocument>>('/AdjustmentDocuments?page=1&pageSize=20'),
    api.get<InventoryKpi>('/Kpi/inventory'),
  ]);

  return {
    products: products.data,
    warehouses: warehouses.data,
    locations: locations.data,
    batches: batches.data,
    inventory: inventory.data,
    inbound: inbound.data,
    outbound: outbound.data,
    transfer: transfer.data,
    adjustment: adjustment.data,
    kpi: kpi.data,
  };
}

export const createProductRequest = (payload: { skuCode: string; name: string; unitOfMeasure: string }) =>
  api.post('/Product', { ...payload, isActive: true });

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

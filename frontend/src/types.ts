export type LoginCredentials = {
  username: string;
  password: string;
};

export type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  role: string;
  expiresAt: string;
};

export type User = {
  id: number;
  username: string;
  role: string;
  isActive: boolean;
  createdAt: string;
};

export type Product = {
  id: number;
  skuCode: string;
  name: string;
  unitOfMeasure: string;
  isActive: boolean;
};

export type Warehouse = {
  id: number;
  code: string;
  name: string;
  address?: string | null;
  isActive: boolean;
};

export type Location = {
  id: number;
  warehouseId: number;
  zoneCode: string;
  aisleCode: string;
  rackCode: string;
  levelCode: string;
  binCode: string;
  isBlocked: boolean;
};

export type Batch = {
  id: number;
  productId: number;
  batchNumber: string;
  manufactureDate?: string | null;
  expiryDate?: string | null;
};

export type InventoryItem = {
  id: number;
  productId: number;
  locationId: number;
  batchId?: number | null;
  quantity: number;
  reservedQuantity: number;
};

export type PagedResult<T> = {
  page: number;
  pageSize: number;
  totalCount: number;
  items: T[];
};

export type InboundOrder = {
  id: number;
  orderNumber: string;
  warehouseId: number;
  partnerId?: number | null;
  status: number;
  expectedDate?: string | null;
  createdAt: string;
  lines: Array<{
    id: number;
    productId: number;
    orderedQty: number;
    receivedQty: number;
    batchId?: number | null;
    condition: number;
  }>;
};

export type OutboundOrder = {
  id: number;
  orderNumber: string;
  warehouseId: number;
  partnerId?: number | null;
  status: number;
  requiredShipDate?: string | null;
  createdAt: string;
  lines: Array<{
    id: number;
    productId: number;
    requestedQty: number;
    allocatedQty: number;
    pickedQty: number;
    shippedQty: number;
  }>;
};

export type TransferOrder = {
  id: number;
  orderNumber: string;
  fromWarehouseId: number;
  toWarehouseId: number;
  status: number;
  createdAt: string;
  lines: Array<{
    id: number;
    productId: number;
    quantity: number;
  }>;
};

export type AdjustmentDocument = {
  id: number;
  documentNumber: string;
  warehouseId: number;
  reasonCodeId?: number | null;
  status: number;
  createdAt: string;
  lines: Array<{
    id: number;
    inventoryItemId: number;
    quantityDelta: number;
  }>;
};

export type InventoryKpi = {
  totalOnHand: number;
  totalReserved: number;
  expiringBatchCount: number;
  agingInventoryCount: number;
  orderCompletionRate: number;
  averageLeadTimeHours: number;
};

export type DashboardData = {
  products: Product[];
  warehouses: Warehouse[];
  locations: Location[];
  batches: Batch[];
  inventory: PagedResult<InventoryItem>;
  inbound: InboundOrder[];
  outbound: OutboundOrder[];
  transfer: PagedResult<TransferOrder>;
  adjustment: PagedResult<AdjustmentDocument>;
  kpi: InventoryKpi | null;
};

export type LookupMaps = {
  productMap: Map<number, Product>;
  warehouseMap: Map<number, Warehouse>;
  locationMap: Map<number, Location>;
  batchMap: Map<number, Batch>;
};

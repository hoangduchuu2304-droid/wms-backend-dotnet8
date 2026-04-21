import { useEffect, useState } from 'react';
import { Alert } from './components/common/Alert';
import { CrudSection } from './components/common/CrudSection';
import { SimpleTable } from './components/common/SimpleTable';
import { LoginForm } from './components/auth/LoginForm';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { AdjustmentTable } from './components/tables/AdjustmentTable';
import { OrderTable } from './components/tables/OrderTable';
import { TransferTable } from './components/tables/TransferTable';
import { type ViewKey } from './config/constants';
import { useAsyncState } from './hooks/useAsyncState';
import { storage } from './lib/storage';
import { DashboardPage } from './pages/DashboardPage';
import { loginRequest, logoutRequest } from './services/authService';
import {
  createAdjustmentRequest,
  createBatchRequest,
  createInboundRequest,
  createLocationRequest,
  createOutboundRequest,
  createProductRequest,
  createTransferRequest,
  createWarehouseRequest,
  executeWorkflowAction,
  fetchDashboardData,
} from './services/wmsService';
import type { DashboardData, LoginCredentials } from './types';

const emptyDashboardData: DashboardData = {
  products: [],
  warehouses: [],
  locations: [],
  batches: [],
  inventory: { page: 1, pageSize: 50, totalCount: 0, items: [] },
  inbound: [],
  outbound: [],
  transfer: { page: 1, pageSize: 20, totalCount: 0, items: [] },
  adjustment: { page: 1, pageSize: 20, totalCount: 0, items: [] },
  kpi: {
    totalOnHand: 0,
    totalReserved: 0,
    expiringBatchCount: 0,
    agingInventoryCount: 0,
    orderCompletionRate: 0,
    averageLeadTimeHours: 0,
  },
};

export default function App() {
  const [token, setToken] = useState(storage.getToken());
  const [role, setRole] = useState(storage.getRole() ?? '');
  const [activeView, setActiveView] = useState<ViewKey>('dashboard');
  const [loginForm, setLoginForm] = useState<LoginCredentials>({ username: 'admin', password: '123456' });
  const [dashboardData, setDashboardData] = useState<DashboardData>(emptyDashboardData);

  const [productForm, setProductForm] = useState({ skuCode: '', name: '', unitOfMeasure: 'PCS' });
  const [warehouseForm, setWarehouseForm] = useState({ code: '', name: '', address: '' });
  const [locationForm, setLocationForm] = useState({ warehouseId: '', zoneCode: 'Z1', aisleCode: 'A1', rackCode: 'R1', levelCode: 'L1', binCode: '' });
  const [batchForm, setBatchForm] = useState({ productId: '', batchNumber: '', manufactureDate: '', expiryDate: '' });
  const [inboundForm, setInboundForm] = useState({ orderNumber: '', warehouseId: '', productId: '', batchId: '', orderedQty: '10' });
  const [outboundForm, setOutboundForm] = useState({ orderNumber: '', warehouseId: '', productId: '', requestedQty: '3' });
  const [transferForm, setTransferForm] = useState({ orderNumber: '', fromWarehouseId: '', toWarehouseId: '', productId: '', quantity: '2' });
  const [adjustmentForm, setAdjustmentForm] = useState({ documentNumber: '', warehouseId: '', inventoryItemId: '', quantityDelta: '1' });

  const { loading, error, setBusy, handleError } = useAsyncState();
  const isAuthenticated = Boolean(token);

  const loadAll = async () => {
    try {
      setBusy(true);
      const data = await fetchDashboardData();
      setDashboardData(data);
      setBusy(false);
    } catch (error) {
      handleError(error);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      void loadAll();
    }
  }, [isAuthenticated]);

  const login = async () => {
    try {
      setBusy(true);
      const data = await loginRequest(loginForm);
      setToken(data.accessToken);
      setRole(data.role);
      setBusy(false);
    } catch (error) {
      handleError(error);
    }
  };

  const logout = () => {
    logoutRequest();
    setToken(null);
    setRole('');
    setDashboardData(emptyDashboardData);
    setActiveView('dashboard');
  };

  const runAndReload = async (action: () => Promise<unknown>, reset?: () => void) => {
    try {
      setBusy(true);
      await action();
      reset?.();
      const data = await fetchDashboardData();
      setDashboardData(data);
      setBusy(false);
    } catch (error) {
      handleError(error);
    }
  };

  if (!isAuthenticated) {
    return (
      <LoginForm
        form={loginForm}
        loading={loading}
        error={error}
        onChange={(field, value) => setLoginForm((prev) => ({ ...prev, [field]: value }))}
        onSubmit={login}
      />
    );
  }

  return (
    <div className="app-shell">
      <Sidebar activeView={activeView} role={role} onNavigate={setActiveView} onLogout={logout} />

      <main className="content">
        <Topbar onRefresh={() => void loadAll()} loading={loading} />
        <Alert message={error} />

        {activeView === 'dashboard' && <DashboardPage data={dashboardData} />}

        {activeView === 'products' && (
          <CrudSection
            title="Sản phẩm"
            form={
              <div className="form-grid">
                <label>Mã SKU<input value={productForm.skuCode} onChange={(e) => setProductForm((prev) => ({ ...prev, skuCode: e.target.value }))} /></label>
                <label>Tên sản phẩm<input value={productForm.name} onChange={(e) => setProductForm((prev) => ({ ...prev, name: e.target.value }))} /></label>
                <label>Đơn vị tính<input value={productForm.unitOfMeasure} onChange={(e) => setProductForm((prev) => ({ ...prev, unitOfMeasure: e.target.value }))} /></label>
              </div>
            }
            onSubmit={() => void runAndReload(() => createProductRequest(productForm), () => setProductForm({ skuCode: '', name: '', unitOfMeasure: 'PCS' }))}
            actionLabel="Tạo sản phẩm"
            table={<SimpleTable headers={['ID', 'SKU', 'Tên sản phẩm', 'Đơn vị tính', 'Kích hoạt']} rows={dashboardData.products.map((p) => [p.id, p.skuCode, p.name, p.unitOfMeasure, p.isActive ? 'Có' : 'Không'])} />}
          />
        )}

        {activeView === 'warehouses' && (
          <CrudSection
            title="Kho hàng"
            form={
              <div className="form-grid">
                <label>Mã kho<input value={warehouseForm.code} onChange={(e) => setWarehouseForm((prev) => ({ ...prev, code: e.target.value }))} /></label>
                <label>Tên kho<input value={warehouseForm.name} onChange={(e) => setWarehouseForm((prev) => ({ ...prev, name: e.target.value }))} /></label>
                <label>Địa chỉ<input value={warehouseForm.address} onChange={(e) => setWarehouseForm((prev) => ({ ...prev, address: e.target.value }))} /></label>
              </div>
            }
            onSubmit={() => void runAndReload(() => createWarehouseRequest(warehouseForm), () => setWarehouseForm({ code: '', name: '', address: '' }))}
            actionLabel="Tạo kho"
            table={<SimpleTable headers={['ID', 'Mã kho', 'Tên kho', 'Địa chỉ']} rows={dashboardData.warehouses.map((w) => [w.id, w.code, w.name, w.address ?? '-'])} />}
          />
        )}

        {activeView === 'locations' && (
          <CrudSection
            title="Vị trí lưu trữ"
            form={
              <div className="form-grid">
                <label>Kho<select value={locationForm.warehouseId} onChange={(e) => setLocationForm((prev) => ({ ...prev, warehouseId: e.target.value }))}><option value="">Chọn kho</option>{dashboardData.warehouses.map((w) => <option key={w.id} value={w.id}>{w.code}</option>)}</select></label>
                <label>Khu vực<input value={locationForm.zoneCode} onChange={(e) => setLocationForm((prev) => ({ ...prev, zoneCode: e.target.value }))} /></label>
                <label>Dãy<input value={locationForm.aisleCode} onChange={(e) => setLocationForm((prev) => ({ ...prev, aisleCode: e.target.value }))} /></label>
                <label>Kệ<input value={locationForm.rackCode} onChange={(e) => setLocationForm((prev) => ({ ...prev, rackCode: e.target.value }))} /></label>
                <label>Tầng<input value={locationForm.levelCode} onChange={(e) => setLocationForm((prev) => ({ ...prev, levelCode: e.target.value }))} /></label>
                <label>Ô chứa<input value={locationForm.binCode} onChange={(e) => setLocationForm((prev) => ({ ...prev, binCode: e.target.value }))} /></label>
              </div>
            }
            onSubmit={() => void runAndReload(() => createLocationRequest({ ...locationForm, warehouseId: Number(locationForm.warehouseId) }), () => setLocationForm({ warehouseId: '', zoneCode: 'Z1', aisleCode: 'A1', rackCode: 'R1', levelCode: 'L1', binCode: '' }))}
            actionLabel="Tạo vị trí"
            table={<SimpleTable headers={['ID', 'Kho', 'Khu vực', 'Ô chứa', 'Khóa vị trí']} rows={dashboardData.locations.map((l) => [l.id, l.warehouseId, l.zoneCode, l.binCode, l.isBlocked ? 'Có' : 'Không'])} />}
          />
        )}

        {activeView === 'batches' && (
          <CrudSection
            title="Lô hàng"
            form={
              <div className="form-grid">
                <label>Sản phẩm<select value={batchForm.productId} onChange={(e) => setBatchForm((prev) => ({ ...prev, productId: e.target.value }))}><option value="">Chọn sản phẩm</option>{dashboardData.products.map((p) => <option key={p.id} value={p.id}>{p.skuCode}</option>)}</select></label>
                <label>Mã lô<input value={batchForm.batchNumber} onChange={(e) => setBatchForm((prev) => ({ ...prev, batchNumber: e.target.value }))} /></label>
                <label>Ngày sản xuất<input type="date" value={batchForm.manufactureDate} onChange={(e) => setBatchForm((prev) => ({ ...prev, manufactureDate: e.target.value }))} /></label>
                <label>Ngày hết hạn<input type="date" value={batchForm.expiryDate} onChange={(e) => setBatchForm((prev) => ({ ...prev, expiryDate: e.target.value }))} /></label>
              </div>
            }
            onSubmit={() => void runAndReload(() => createBatchRequest({ productId: Number(batchForm.productId), batchNumber: batchForm.batchNumber, manufactureDate: batchForm.manufactureDate || null, expiryDate: batchForm.expiryDate || null }), () => setBatchForm({ productId: '', batchNumber: '', manufactureDate: '', expiryDate: '' }))}
            actionLabel="Tạo lô"
            table={<SimpleTable headers={['ID', 'Sản phẩm', 'Mã lô', 'Ngày sản xuất', 'Ngày hết hạn']} rows={dashboardData.batches.map((b) => [b.id, b.productId, b.batchNumber, b.manufactureDate?.slice(0, 10) ?? '-', b.expiryDate?.slice(0, 10) ?? '-'])} />}
          />
        )}

        {activeView === 'inventory' && (
          <section className="panel stack gap-md">
            <h2>Tồn kho</h2>
            <SimpleTable headers={['ID', 'Sản phẩm', 'Vị trí', 'Lô', 'Số lượng', 'Giữ chỗ']} rows={dashboardData.inventory.items.map((item) => [item.id, item.productId, item.locationId, item.batchId ?? '-', item.quantity, item.reservedQuantity])} />
          </section>
        )}

        {activeView === 'inbound' && (
          <CrudSection
            title="Phiếu nhập kho"
            form={
              <div className="form-grid">
                <label>Số phiếu<input value={inboundForm.orderNumber} onChange={(e) => setInboundForm((prev) => ({ ...prev, orderNumber: e.target.value }))} /></label>
                <label>Kho<select value={inboundForm.warehouseId} onChange={(e) => setInboundForm((prev) => ({ ...prev, warehouseId: e.target.value }))}><option value="">Chọn kho</option>{dashboardData.warehouses.map((w) => <option key={w.id} value={w.id}>{w.code}</option>)}</select></label>
                <label>Sản phẩm<select value={inboundForm.productId} onChange={(e) => setInboundForm((prev) => ({ ...prev, productId: e.target.value }))}><option value="">Chọn sản phẩm</option>{dashboardData.products.map((p) => <option key={p.id} value={p.id}>{p.skuCode}</option>)}</select></label>
                <label>Lô<select value={inboundForm.batchId} onChange={(e) => setInboundForm((prev) => ({ ...prev, batchId: e.target.value }))}><option value="">Không dùng lô</option>{dashboardData.batches.map((b) => <option key={b.id} value={b.id}>{b.batchNumber}</option>)}</select></label>
                <label>Số lượng nhập<input type="number" value={inboundForm.orderedQty} onChange={(e) => setInboundForm((prev) => ({ ...prev, orderedQty: e.target.value }))} /></label>
              </div>
            }
            onSubmit={() => void runAndReload(() => createInboundRequest({ orderNumber: inboundForm.orderNumber, warehouseId: Number(inboundForm.warehouseId), productId: Number(inboundForm.productId), batchId: inboundForm.batchId ? Number(inboundForm.batchId) : null, orderedQty: Number(inboundForm.orderedQty) }), () => setInboundForm({ orderNumber: '', warehouseId: '', productId: '', batchId: '', orderedQty: '10' }))}
            actionLabel="Tạo phiếu nhập"
            table={<OrderTable type="inbound" rows={dashboardData.inbound} onAction={(url) => runAndReload(() => executeWorkflowAction(url))} />}
          />
        )}

        {activeView === 'outbound' && (
          <CrudSection
            title="Phiếu xuất kho"
            form={
              <div className="form-grid">
                <label>Số phiếu<input value={outboundForm.orderNumber} onChange={(e) => setOutboundForm((prev) => ({ ...prev, orderNumber: e.target.value }))} /></label>
                <label>Kho<select value={outboundForm.warehouseId} onChange={(e) => setOutboundForm((prev) => ({ ...prev, warehouseId: e.target.value }))}><option value="">Chọn kho</option>{dashboardData.warehouses.map((w) => <option key={w.id} value={w.id}>{w.code}</option>)}</select></label>
                <label>Sản phẩm<select value={outboundForm.productId} onChange={(e) => setOutboundForm((prev) => ({ ...prev, productId: e.target.value }))}><option value="">Chọn sản phẩm</option>{dashboardData.products.map((p) => <option key={p.id} value={p.id}>{p.skuCode}</option>)}</select></label>
                <label>Số lượng yêu cầu<input type="number" value={outboundForm.requestedQty} onChange={(e) => setOutboundForm((prev) => ({ ...prev, requestedQty: e.target.value }))} /></label>
              </div>
            }
            onSubmit={() => void runAndReload(() => createOutboundRequest({ orderNumber: outboundForm.orderNumber, warehouseId: Number(outboundForm.warehouseId), productId: Number(outboundForm.productId), requestedQty: Number(outboundForm.requestedQty) }), () => setOutboundForm({ orderNumber: '', warehouseId: '', productId: '', requestedQty: '3' }))}
            actionLabel="Tạo phiếu xuất"
            table={<OrderTable type="outbound" rows={dashboardData.outbound} onAction={(url) => runAndReload(() => executeWorkflowAction(url))} />}
          />
        )}

        {activeView === 'transfer' && (
          <CrudSection
            title="Phiếu chuyển kho"
            form={
              <div className="form-grid">
                <label>Số phiếu<input value={transferForm.orderNumber} onChange={(e) => setTransferForm((prev) => ({ ...prev, orderNumber: e.target.value }))} /></label>
                <label>Từ kho<select value={transferForm.fromWarehouseId} onChange={(e) => setTransferForm((prev) => ({ ...prev, fromWarehouseId: e.target.value }))}><option value="">Chọn kho</option>{dashboardData.warehouses.map((w) => <option key={w.id} value={w.id}>{w.code}</option>)}</select></label>
                <label>Đến kho<select value={transferForm.toWarehouseId} onChange={(e) => setTransferForm((prev) => ({ ...prev, toWarehouseId: e.target.value }))}><option value="">Chọn kho</option>{dashboardData.warehouses.map((w) => <option key={w.id} value={w.id}>{w.code}</option>)}</select></label>
                <label>Sản phẩm<select value={transferForm.productId} onChange={(e) => setTransferForm((prev) => ({ ...prev, productId: e.target.value }))}><option value="">Chọn sản phẩm</option>{dashboardData.products.map((p) => <option key={p.id} value={p.id}>{p.skuCode}</option>)}</select></label>
                <label>Số lượng chuyển<input type="number" value={transferForm.quantity} onChange={(e) => setTransferForm((prev) => ({ ...prev, quantity: e.target.value }))} /></label>
              </div>
            }
            onSubmit={() => void runAndReload(() => createTransferRequest({ orderNumber: transferForm.orderNumber, fromWarehouseId: Number(transferForm.fromWarehouseId), toWarehouseId: Number(transferForm.toWarehouseId), productId: Number(transferForm.productId), quantity: Number(transferForm.quantity) }), () => setTransferForm({ orderNumber: '', fromWarehouseId: '', toWarehouseId: '', productId: '', quantity: '2' }))}
            actionLabel="Tạo phiếu chuyển"
            table={<TransferTable rows={dashboardData.transfer.items} onAction={(url) => runAndReload(() => executeWorkflowAction(url))} />}
          />
        )}

        {activeView === 'adjustment' && (
          <CrudSection
            title="Phiếu điều chỉnh"
            form={
              <div className="form-grid">
                <label>Số chứng từ<input value={adjustmentForm.documentNumber} onChange={(e) => setAdjustmentForm((prev) => ({ ...prev, documentNumber: e.target.value }))} /></label>
                <label>Kho<select value={adjustmentForm.warehouseId} onChange={(e) => setAdjustmentForm((prev) => ({ ...prev, warehouseId: e.target.value }))}><option value="">Chọn kho</option>{dashboardData.warehouses.map((w) => <option key={w.id} value={w.id}>{w.code}</option>)}</select></label>
                <label>Tồn kho<select value={adjustmentForm.inventoryItemId} onChange={(e) => setAdjustmentForm((prev) => ({ ...prev, inventoryItemId: e.target.value }))}><option value="">Chọn dòng tồn kho</option>{dashboardData.inventory.items.map((item) => <option key={item.id} value={item.id}>#{item.id} - SP {item.productId}</option>)}</select></label>
                <label>Số lượng điều chỉnh<input type="number" value={adjustmentForm.quantityDelta} onChange={(e) => setAdjustmentForm((prev) => ({ ...prev, quantityDelta: e.target.value }))} /></label>
              </div>
            }
            onSubmit={() => void runAndReload(() => createAdjustmentRequest({ documentNumber: adjustmentForm.documentNumber, warehouseId: Number(adjustmentForm.warehouseId), inventoryItemId: Number(adjustmentForm.inventoryItemId), quantityDelta: Number(adjustmentForm.quantityDelta) }), () => setAdjustmentForm({ documentNumber: '', warehouseId: '', inventoryItemId: '', quantityDelta: '1' }))}
            actionLabel="Tạo phiếu điều chỉnh"
            table={<AdjustmentTable rows={dashboardData.adjustment.items} onAction={(url) => runAndReload(() => executeWorkflowAction(url))} />}
          />
        )}
      </main>
    </div>
  );
}

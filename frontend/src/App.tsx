import { useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  LogIn,
  LogOut,
  Package,
  ShieldCheck,
  Truck,
  Warehouse,
} from 'lucide-react';
import { api } from './lib/api';
import { storage } from './lib/storage';
import type {
  AdjustmentDocument,
  Batch,
  InboundOrder,
  InventoryItem,
  InventoryKpi,
  Location,
  LoginResponse,
  OutboundOrder,
  PagedResult,
  Product,
  TransferOrder,
  Warehouse as WarehouseType,
} from './types';

type ViewKey = 'dashboard' | 'products' | 'warehouses' | 'locations' | 'batches' | 'inventory' | 'inbound' | 'outbound' | 'transfer' | 'adjustment';

type LoadableState = {
  loading: boolean;
  error: string;
};

const navItems: Array<{ key: ViewKey; label: string; icon: typeof LayoutDashboard }> = [
  { key: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { key: 'products', label: 'Sản phẩm', icon: Package },
  { key: 'warehouses', label: 'Kho hàng', icon: Warehouse },
  { key: 'locations', label: 'Vị trí', icon: Boxes },
  { key: 'batches', label: 'Lô hàng', icon: ClipboardList },
  { key: 'inventory', label: 'Tồn kho', icon: ShieldCheck },
  { key: 'inbound', label: 'Nhập kho', icon: Truck },
  { key: 'outbound', label: 'Xuất kho', icon: Package },
  { key: 'transfer', label: 'Chuyển kho', icon: ArrowRightLeft },
  { key: 'adjustment', label: 'Điều chỉnh', icon: ClipboardList },
];

const initialState: LoadableState = { loading: false, error: '' };

const roleMap: Record<string, string> = {
  Admin: 'Quản trị viên',
  Supervisor: 'Giám sát',
  Operator: 'Nhân viên vận hành',
};

const inboundStatusMap: Record<number, string> = {
  0: 'Nháp',
  1: 'Đã xác nhận',
  2: 'Đang nhận',
  3: 'Nhận một phần',
  4: 'Đã đưa vào kho',
  5: 'Hoàn thành',
};

const outboundStatusMap: Record<number, string> = {
  0: 'Nháp',
  1: 'Đã xác nhận',
  2: 'Đang cấp phát',
  3: 'Cấp phát một phần',
  4: 'Đã cấp phát',
  5: 'Xuất một phần',
  6: 'Đã xuất',
  7: 'Hoàn thành',
};

const transferStatusMap: Record<number, string> = {
  0: 'Nháp',
  1: 'Đã xác nhận',
  2: 'Đang vận chuyển',
  3: 'Hoàn thành',
};

const adjustmentStatusMap: Record<number, string> = {
  0: 'Nháp',
  1: 'Đã duyệt',
  2: 'Hoàn thành',
};

export default function App() {
  const [token, setToken] = useState(storage.getToken());
  const [role, setRole] = useState(storage.getRole() ?? '');
  const [activeView, setActiveView] = useState<ViewKey>('dashboard');
  const [status, setStatus] = useState<LoadableState>(initialState);
  const [loginForm, setLoginForm] = useState({ username: 'admin', password: '123456' });

  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [inventory, setInventory] = useState<PagedResult<InventoryItem> | null>(null);
  const [inbound, setInbound] = useState<InboundOrder[]>([]);
  const [outbound, setOutbound] = useState<OutboundOrder[]>([]);
  const [transfer, setTransfer] = useState<PagedResult<TransferOrder> | null>(null);
  const [adjustment, setAdjustment] = useState<PagedResult<AdjustmentDocument> | null>(null);
  const [kpi, setKpi] = useState<InventoryKpi | null>(null);

  const [productForm, setProductForm] = useState({ skuCode: '', name: '', unitOfMeasure: 'PCS' });
  const [warehouseForm, setWarehouseForm] = useState({ code: '', name: '', address: '' });
  const [locationForm, setLocationForm] = useState({ warehouseId: '', zoneCode: 'Z1', aisleCode: 'A1', rackCode: 'R1', levelCode: 'L1', binCode: '' });
  const [batchForm, setBatchForm] = useState({ productId: '', batchNumber: '', manufactureDate: '', expiryDate: '' });
  const [inboundForm, setInboundForm] = useState({ orderNumber: '', warehouseId: '', productId: '', batchId: '', orderedQty: '10' });
  const [outboundForm, setOutboundForm] = useState({ orderNumber: '', warehouseId: '', productId: '', requestedQty: '3' });
  const [transferForm, setTransferForm] = useState({ orderNumber: '', fromWarehouseId: '', toWarehouseId: '', productId: '', quantity: '2' });
  const [adjustmentForm, setAdjustmentForm] = useState({ documentNumber: '', warehouseId: '', inventoryItemId: '', quantityDelta: '1' });

  const isAuthenticated = Boolean(token);

  const summaryCards = useMemo(
    () => [
      { label: 'Sản phẩm', value: products.length },
      { label: 'Kho hàng', value: warehouses.length },
      { label: 'Vị trí lưu trữ', value: locations.length },
      { label: 'Tổng tồn hiện có', value: kpi?.totalOnHand ?? 0 },
    ],
    [products.length, warehouses.length, locations.length, kpi?.totalOnHand],
  );

  const setBusy = (loading: boolean, error = '') => setStatus({ loading, error });

  const handleError = (error: unknown) => {
    const message = typeof error === 'object' && error !== null && 'response' in error
      ? (error as { response?: { data?: { detail?: string; title?: string } } }).response?.data?.detail
          || (error as { response?: { data?: { detail?: string; title?: string } } }).response?.data?.title
          || 'Yêu cầu thất bại.'
      : 'Yêu cầu thất bại.';
    setBusy(false, message);
  };

  const login = async () => {
    try {
      setBusy(true);
      const { data } = await api.post<LoginResponse>('/Auth/login', loginForm);
      storage.setToken(data.accessToken);
      storage.setRole(data.role);
      setToken(data.accessToken);
      setRole(data.role);
      setBusy(false);
      await loadAll();
    } catch (error) {
      handleError(error);
    }
  };

  const logout = () => {
    storage.clearAuth();
    setToken(null);
    setRole('');
    setProducts([]);
    setWarehouses([]);
    setLocations([]);
    setBatches([]);
    setInventory(null);
    setInbound([]);
    setOutbound([]);
    setTransfer(null);
    setAdjustment(null);
    setKpi(null);
  };

  const loadAll = async () => {
    try {
      setBusy(true);
      const [productsRes, warehousesRes, locationsRes, batchesRes, inventoryRes, inboundRes, outboundRes, transferRes, adjustmentRes, kpiRes] = await Promise.all([
        api.get<Product[]>('/Product'),
        api.get<WarehouseType[]>('/Warehouses'),
        api.get<Location[]>('/Locations'),
        api.get<Batch[]>('/Batches'),
        api.get<PagedResult<InventoryItem>>('/InventoryItems?page=1&pageSize=50'),
        api.get<InboundOrder[]>('/InboundOrders'),
        api.get<OutboundOrder[]>('/OutboundOrders'),
        api.get<PagedResult<TransferOrder>>('/TransferOrders?page=1&pageSize=20'),
        api.get<PagedResult<AdjustmentDocument>>('/AdjustmentDocuments?page=1&pageSize=20'),
        api.get<InventoryKpi>('/Kpi/inventory'),
      ]);

      setProducts(productsRes.data);
      setWarehouses(warehousesRes.data);
      setLocations(locationsRes.data);
      setBatches(batchesRes.data);
      setInventory(inventoryRes.data);
      setInbound(inboundRes.data);
      setOutbound(outboundRes.data);
      setTransfer(transferRes.data);
      setAdjustment(adjustmentRes.data);
      setKpi(kpiRes.data);
      setBusy(false);
    } catch (error) {
      handleError(error);
    }
  };

  const createProduct = async () => {
    try {
      setBusy(true);
      await api.post('/Product', { ...productForm, isActive: true });
      setProductForm({ skuCode: '', name: '', unitOfMeasure: 'PCS' });
      await loadAll();
    } catch (error) {
      handleError(error);
    }
  };

  const createWarehouse = async () => {
    try {
      setBusy(true);
      await api.post('/Warehouses', { ...warehouseForm, isActive: true });
      setWarehouseForm({ code: '', name: '', address: '' });
      await loadAll();
    } catch (error) {
      handleError(error);
    }
  };

  const createLocation = async () => {
    try {
      setBusy(true);
      await api.post('/Locations', { ...locationForm, warehouseId: Number(locationForm.warehouseId), isBlocked: false });
      setLocationForm({ warehouseId: '', zoneCode: 'Z1', aisleCode: 'A1', rackCode: 'R1', levelCode: 'L1', binCode: '' });
      await loadAll();
    } catch (error) {
      handleError(error);
    }
  };

  const createBatch = async () => {
    try {
      setBusy(true);
      await api.post('/Batches', {
        productId: Number(batchForm.productId),
        batchNumber: batchForm.batchNumber,
        manufactureDate: batchForm.manufactureDate || null,
        expiryDate: batchForm.expiryDate || null,
      });
      setBatchForm({ productId: '', batchNumber: '', manufactureDate: '', expiryDate: '' });
      await loadAll();
    } catch (error) {
      handleError(error);
    }
  };

  const createInbound = async () => {
    try {
      setBusy(true);
      await api.post('/InboundOrders', {
        orderNumber: inboundForm.orderNumber,
        warehouseId: Number(inboundForm.warehouseId),
        expectedDate: new Date().toISOString(),
        lines: [
          {
            productId: Number(inboundForm.productId),
            orderedQty: Number(inboundForm.orderedQty),
            batchId: inboundForm.batchId ? Number(inboundForm.batchId) : null,
            condition: 0,
          },
        ],
      });
      setInboundForm({ orderNumber: '', warehouseId: '', productId: '', batchId: '', orderedQty: '10' });
      await loadAll();
    } catch (error) {
      handleError(error);
    }
  };

  const createOutbound = async () => {
    try {
      setBusy(true);
      await api.post('/OutboundOrders', {
        orderNumber: outboundForm.orderNumber,
        warehouseId: Number(outboundForm.warehouseId),
        requiredShipDate: new Date().toISOString(),
        lines: [
          {
            productId: Number(outboundForm.productId),
            requestedQty: Number(outboundForm.requestedQty),
          },
        ],
      });
      setOutboundForm({ orderNumber: '', warehouseId: '', productId: '', requestedQty: '3' });
      await loadAll();
    } catch (error) {
      handleError(error);
    }
  };

  const createTransfer = async () => {
    try {
      setBusy(true);
      await api.post('/TransferOrders', {
        orderNumber: transferForm.orderNumber,
        fromWarehouseId: Number(transferForm.fromWarehouseId),
        toWarehouseId: Number(transferForm.toWarehouseId),
        lines: [
          {
            productId: Number(transferForm.productId),
            quantity: Number(transferForm.quantity),
          },
        ],
      });
      setTransferForm({ orderNumber: '', fromWarehouseId: '', toWarehouseId: '', productId: '', quantity: '2' });
      await loadAll();
    } catch (error) {
      handleError(error);
    }
  };

  const createAdjustment = async () => {
    try {
      setBusy(true);
      await api.post('/AdjustmentDocuments', {
        documentNumber: adjustmentForm.documentNumber,
        warehouseId: Number(adjustmentForm.warehouseId),
        reasonCodeId: null,
        lines: [
          {
            inventoryItemId: Number(adjustmentForm.inventoryItemId),
            quantityDelta: Number(adjustmentForm.quantityDelta),
          },
        ],
      });
      setAdjustmentForm({ documentNumber: '', warehouseId: '', inventoryItemId: '', quantityDelta: '1' });
      await loadAll();
    } catch (error) {
      handleError(error);
    }
  };

  const executeAction = async (url: string) => {
    try {
      setBusy(true);
      await api.post(url, {});
      await loadAll();
    } catch (error) {
      handleError(error);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="auth-shell">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-icon"><LogIn size={26} /></div>
            <div>
              <h1>Huu WMS</h1>
              <p>Đăng nhập để quản lý kho và thao tác các nghiệp vụ WMS.</p>
            </div>
          </div>
          <div className="form-grid single">
            <label>
              Tên đăng nhập
              <input value={loginForm.username} onChange={(e) => setLoginForm((prev) => ({ ...prev, username: e.target.value }))} />
            </label>
            <label>
              Mật khẩu
              <input type="password" value={loginForm.password} onChange={(e) => setLoginForm((prev) => ({ ...prev, password: e.target.value }))} />
            </label>
          </div>
          {status.error && <div className="alert error">{status.error}</div>}
          <button className="primary-btn full" onClick={login} disabled={status.loading}>
            {status.loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
          <p className="hint">Tài khoản demo: admin / 123456</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">Huu WMS</div>
          <div className="role-chip">Vai trò: {roleMap[role] ?? role}</div>
        </div>
        <nav className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.key} className={`nav-item ${activeView === item.key ? 'active' : ''}`} onClick={() => setActiveView(item.key)}>
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <button className="secondary-btn" onClick={logout}><LogOut size={16} /> Đăng xuất</button>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <h1>Hệ thống quản lý kho</h1>
         
          </div>
          <button className="secondary-btn" onClick={loadAll} disabled={status.loading}>Làm mới dữ liệu</button>
        </header>

        {status.error && <div className="alert error">{status.error}</div>}

        {activeView === 'dashboard' && (
          <section className="stack gap-lg">
            <div className="card-grid">
              {summaryCards.map((card) => (
                <div className="stat-card" key={card.label}>
                  <span>{card.label}</span>
                  <strong>{card.value}</strong>
                </div>
              ))}
            </div>
            <div className="card-grid dashboard-two">
              <div className="panel">
                <h2>KPI tồn kho</h2>
                <div className="kpi-list">
                  <div><span>Tổng tồn hiện có</span><strong>{kpi?.totalOnHand ?? 0}</strong></div>
                  <div><span>Tổng hàng đang giữ chỗ</span><strong>{kpi?.totalReserved ?? 0}</strong></div>
                  <div><span>Số lô sắp hết hạn</span><strong>{kpi?.expiringBatchCount ?? 0}</strong></div>
                  <div><span>Tỷ lệ hoàn thành đơn</span><strong>{kpi?.orderCompletionRate ?? 0}%</strong></div>
                  <div><span>Lead time trung bình</span><strong>{kpi?.averageLeadTimeHours ?? 0} giờ</strong></div>
                </div>
              </div>
              <div className="panel">
                <h2>Luồng demo nhanh</h2>
                <ol className="ordered-list">
                  <li>Tạo dữ liệu nền: sản phẩm, kho, vị trí, lô.</li>
                  <li>Tạo phiếu nhập và hoàn tất để tăng tồn kho.</li>
                  <li>Tạo phiếu xuất một dòng để cấp phát và xuất hàng.</li>
                  <li>Tạo phiếu chuyển kho và điều chỉnh nếu cần demo nâng cao.</li>
                </ol>
              </div>
            </div>
          </section>
        )}

        {activeView === 'products' && (
          <CrudPage
            title="Sản phẩm"
            form={
              <div className="form-grid">
                <label>Mã SKU<input value={productForm.skuCode} onChange={(e) => setProductForm((prev) => ({ ...prev, skuCode: e.target.value }))} /></label>
                <label>Tên sản phẩm<input value={productForm.name} onChange={(e) => setProductForm((prev) => ({ ...prev, name: e.target.value }))} /></label>
                <label>Đơn vị tính<input value={productForm.unitOfMeasure} onChange={(e) => setProductForm((prev) => ({ ...prev, unitOfMeasure: e.target.value }))} /></label>
              </div>
            }
            onSubmit={createProduct}
            actionLabel="Tạo sản phẩm"
            table={
              <SimpleTable
                headers={['ID', 'SKU', 'Tên sản phẩm', 'Đơn vị tính', 'Trạng thái']}
                rows={products.map((p) => [p.id, p.skuCode, p.name, p.unitOfMeasure, p.isActive ? 'Hoạt động' : 'Ngừng dùng'])}
              />
            }
          />
        )}

        {activeView === 'warehouses' && (
          <CrudPage
            title="Kho hàng"
            form={
              <div className="form-grid">
                <label>Mã kho<input value={warehouseForm.code} onChange={(e) => setWarehouseForm((prev) => ({ ...prev, code: e.target.value }))} /></label>
                <label>Tên kho<input value={warehouseForm.name} onChange={(e) => setWarehouseForm((prev) => ({ ...prev, name: e.target.value }))} /></label>
                <label>Địa chỉ<input value={warehouseForm.address} onChange={(e) => setWarehouseForm((prev) => ({ ...prev, address: e.target.value }))} /></label>
              </div>
            }
            onSubmit={createWarehouse}
            actionLabel="Tạo kho"
            table={<SimpleTable headers={['ID', 'Mã kho', 'Tên kho', 'Địa chỉ']} rows={warehouses.map((w) => [w.id, w.code, w.name, w.address ?? '-'])} />}
          />
        )}

        {activeView === 'locations' && (
          <CrudPage
            title="Vị trí lưu trữ"
            form={
              <div className="form-grid">
                <label>Kho<select value={locationForm.warehouseId} onChange={(e) => setLocationForm((prev) => ({ ...prev, warehouseId: e.target.value }))}><option value="">Chọn kho</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.code}</option>)}</select></label>
                <label>Khu<input value={locationForm.zoneCode} onChange={(e) => setLocationForm((prev) => ({ ...prev, zoneCode: e.target.value }))} /></label>
                <label>Dãy<input value={locationForm.aisleCode} onChange={(e) => setLocationForm((prev) => ({ ...prev, aisleCode: e.target.value }))} /></label>
                <label>Kệ<input value={locationForm.rackCode} onChange={(e) => setLocationForm((prev) => ({ ...prev, rackCode: e.target.value }))} /></label>
                <label>Tầng<input value={locationForm.levelCode} onChange={(e) => setLocationForm((prev) => ({ ...prev, levelCode: e.target.value }))} /></label>
                <label>Ô/Bin<input value={locationForm.binCode} onChange={(e) => setLocationForm((prev) => ({ ...prev, binCode: e.target.value }))} /></label>
              </div>
            }
            onSubmit={createLocation}
            actionLabel="Tạo vị trí"
            table={<SimpleTable headers={['ID', 'Kho', 'Khu', 'Ô/Bin', 'Trạng thái']} rows={locations.map((l) => [l.id, l.warehouseId, l.zoneCode, l.binCode, l.isBlocked ? 'Đang khóa' : 'Sẵn sàng'])} />}
          />
        )}

        {activeView === 'batches' && (
          <CrudPage
            title="Lô hàng"
            form={
              <div className="form-grid">
                <label>Sản phẩm<select value={batchForm.productId} onChange={(e) => setBatchForm((prev) => ({ ...prev, productId: e.target.value }))}><option value="">Chọn sản phẩm</option>{products.map((p) => <option key={p.id} value={p.id}>{p.skuCode}</option>)}</select></label>
                <label>Mã lô<input value={batchForm.batchNumber} onChange={(e) => setBatchForm((prev) => ({ ...prev, batchNumber: e.target.value }))} /></label>
                <label>Ngày sản xuất<input type="date" value={batchForm.manufactureDate} onChange={(e) => setBatchForm((prev) => ({ ...prev, manufactureDate: e.target.value }))} /></label>
                <label>Ngày hết hạn<input type="date" value={batchForm.expiryDate} onChange={(e) => setBatchForm((prev) => ({ ...prev, expiryDate: e.target.value }))} /></label>
              </div>
            }
            onSubmit={createBatch}
            actionLabel="Tạo lô hàng"
            table={<SimpleTable headers={['ID', 'Sản phẩm', 'Mã lô', 'Ngày sản xuất', 'Ngày hết hạn']} rows={batches.map((b) => [b.id, b.productId, b.batchNumber, b.manufactureDate?.slice(0, 10) ?? '-', b.expiryDate?.slice(0, 10) ?? '-'])} />}
          />
        )}

        {activeView === 'inventory' && (
          <section className="panel stack gap-md">
            <h2>Tồn kho</h2>
            <SimpleTable headers={['ID', 'Sản phẩm', 'Vị trí', 'Lô', 'Số lượng', 'Giữ chỗ']} rows={(inventory?.items ?? []).map((item) => [item.id, item.productId, item.locationId, item.batchId ?? '-', item.quantity, item.reservedQuantity])} />
          </section>
        )}

        {activeView === 'inbound' && (
          <section className="stack gap-lg">
            <CrudPage
              title="Phiếu nhập kho"
              form={
                <div className="form-grid">
                  <label>Số phiếu<input value={inboundForm.orderNumber} onChange={(e) => setInboundForm((prev) => ({ ...prev, orderNumber: e.target.value }))} /></label>
                  <label>Kho<select value={inboundForm.warehouseId} onChange={(e) => setInboundForm((prev) => ({ ...prev, warehouseId: e.target.value }))}><option value="">Chọn kho</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.code}</option>)}</select></label>
                  <label>Sản phẩm<select value={inboundForm.productId} onChange={(e) => setInboundForm((prev) => ({ ...prev, productId: e.target.value }))}><option value="">Chọn sản phẩm</option>{products.map((p) => <option key={p.id} value={p.id}>{p.skuCode}</option>)}</select></label>
                  <label>Lô<select value={inboundForm.batchId} onChange={(e) => setInboundForm((prev) => ({ ...prev, batchId: e.target.value }))}><option value="">Không dùng lô</option>{batches.map((b) => <option key={b.id} value={b.id}>{b.batchNumber}</option>)}</select></label>
                  <label>Số lượng nhập<input type="number" value={inboundForm.orderedQty} onChange={(e) => setInboundForm((prev) => ({ ...prev, orderedQty: e.target.value }))} /></label>
                </div>
              }
              onSubmit={createInbound}
              actionLabel="Tạo phiếu nhập"
              table={<OrderTable type="inbound" rows={inbound} onAction={executeAction} />}
            />
          </section>
        )}

        {activeView === 'outbound' && (
          <CrudPage
            title="Phiếu xuất kho"
            form={
              <div className="form-grid">
                <label>Số phiếu<input value={outboundForm.orderNumber} onChange={(e) => setOutboundForm((prev) => ({ ...prev, orderNumber: e.target.value }))} /></label>
                <label>Kho<select value={outboundForm.warehouseId} onChange={(e) => setOutboundForm((prev) => ({ ...prev, warehouseId: e.target.value }))}><option value="">Chọn kho</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.code}</option>)}</select></label>
                <label>Sản phẩm<select value={outboundForm.productId} onChange={(e) => setOutboundForm((prev) => ({ ...prev, productId: e.target.value }))}><option value="">Chọn sản phẩm</option>{products.map((p) => <option key={p.id} value={p.id}>{p.skuCode}</option>)}</select></label>
                <label>Số lượng yêu cầu<input type="number" value={outboundForm.requestedQty} onChange={(e) => setOutboundForm((prev) => ({ ...prev, requestedQty: e.target.value }))} /></label>
              </div>
            }
            onSubmit={createOutbound}
            actionLabel="Tạo phiếu xuất"
            table={<OrderTable type="outbound" rows={outbound} onAction={executeAction} />}
          />
        )}

        {activeView === 'transfer' && (
          <CrudPage
            title="Phiếu chuyển kho"
            form={
              <div className="form-grid">
                <label>Số phiếu<input value={transferForm.orderNumber} onChange={(e) => setTransferForm((prev) => ({ ...prev, orderNumber: e.target.value }))} /></label>
                <label>Từ kho<select value={transferForm.fromWarehouseId} onChange={(e) => setTransferForm((prev) => ({ ...prev, fromWarehouseId: e.target.value }))}><option value="">Chọn kho</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.code}</option>)}</select></label>
                <label>Đến kho<select value={transferForm.toWarehouseId} onChange={(e) => setTransferForm((prev) => ({ ...prev, toWarehouseId: e.target.value }))}><option value="">Chọn kho</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.code}</option>)}</select></label>
                <label>Sản phẩm<select value={transferForm.productId} onChange={(e) => setTransferForm((prev) => ({ ...prev, productId: e.target.value }))}><option value="">Chọn sản phẩm</option>{products.map((p) => <option key={p.id} value={p.id}>{p.skuCode}</option>)}</select></label>
                <label>Số lượng<input type="number" value={transferForm.quantity} onChange={(e) => setTransferForm((prev) => ({ ...prev, quantity: e.target.value }))} /></label>
              </div>
            }
            onSubmit={createTransfer}
            actionLabel="Tạo phiếu chuyển"
            table={<TransferTable rows={transfer?.items ?? []} onAction={executeAction} />}
          />
        )}

        {activeView === 'adjustment' && (
          <CrudPage
            title="Phiếu điều chỉnh"
            form={
              <div className="form-grid">
                <label>Số chứng từ<input value={adjustmentForm.documentNumber} onChange={(e) => setAdjustmentForm((prev) => ({ ...prev, documentNumber: e.target.value }))} /></label>
                <label>Kho<select value={adjustmentForm.warehouseId} onChange={(e) => setAdjustmentForm((prev) => ({ ...prev, warehouseId: e.target.value }))}><option value="">Chọn kho</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.code}</option>)}</select></label>
                <label>Tồn kho<select value={adjustmentForm.inventoryItemId} onChange={(e) => setAdjustmentForm((prev) => ({ ...prev, inventoryItemId: e.target.value }))}><option value="">Chọn tồn kho</option>{(inventory?.items ?? []).map((item) => <option key={item.id} value={item.id}>#{item.id} - Sản phẩm {item.productId}</option>)}</select></label>
                <label>Chênh lệch số lượng<input type="number" value={adjustmentForm.quantityDelta} onChange={(e) => setAdjustmentForm((prev) => ({ ...prev, quantityDelta: e.target.value }))} /></label>
              </div>
            }
            onSubmit={createAdjustment}
            actionLabel="Tạo phiếu điều chỉnh"
            table={<AdjustmentTable rows={adjustment?.items ?? []} onAction={executeAction} />}
          />
        )}
      </main>
    </div>
  );
}

type CrudPageProps = {
  title: string;
  form: React.ReactNode;
  table: React.ReactNode;
  actionLabel: string;
  onSubmit: () => void;
};

function CrudPage({ title, form, table, actionLabel, onSubmit }: CrudPageProps) {
  return (
    <section className="stack gap-lg">
      <div className="panel">
        <div className="panel-header">
          <h2>{title}</h2>
          <button className="primary-btn" onClick={onSubmit}>{actionLabel}</button>
        </div>
        {form}
      </div>
      <div className="panel">{table}</div>
    </section>
  );
}

type SimpleTableProps = {
  headers: Array<string | number>;
  rows: Array<Array<string | number | null>>;
};

function SimpleTable({ headers, rows }: SimpleTableProps) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{headers.map((header) => <th key={String(header)}>{header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={headers.length} className="empty">Chưa có dữ liệu.</td></tr>
          ) : rows.map((row, index) => (
            <tr key={index}>{row.map((cell, cellIndex) => <td key={`${index}-${cellIndex}`}>{cell ?? '-'}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusBadge({ value, label }: { value: number; label: string }) {
  return <span className="status-badge" data-status={value}>{label}</span>;
}

function OrderTable({ type, rows, onAction }: { type: 'inbound' | 'outbound'; rows: InboundOrder[] | OutboundOrder[]; onAction: (url: string) => Promise<void> }) {
  const getStatusLabel = (status: number) => (type === 'inbound' ? inboundStatusMap[status] : outboundStatusMap[status]) ?? `Trạng thái ${status}`;

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Số phiếu</th>
            <th>Kho</th>
            <th>Trạng thái</th>
            <th>Số dòng</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={6} className="empty">Chưa có dữ liệu.</td></tr>
          ) : rows.map((row) => (
            <tr key={row.id}>
              <td>{row.id}</td>
              <td>{row.orderNumber}</td>
              <td>{row.warehouseId}</td>
              <td><StatusBadge value={row.status} label={getStatusLabel(row.status)} /></td>
              <td>{row.lines.length}</td>
              <td>
                <div className="action-group">
                  {type === 'inbound' ? (
                    <>
                      <button className="ghost-btn" onClick={() => onAction(`/InboundOrders/${row.id}/confirm`)}>Xác nhận</button>
                      <button className="ghost-btn" onClick={() => onAction(`/InboundOrders/${row.id}/receive`)}>Nhận hàng</button>
                      <button className="ghost-btn" onClick={() => onAction(`/InboundOrders/${row.id}/complete`)}>Hoàn thành</button>
                    </>
                  ) : (
                    <>
                      <button className="ghost-btn" onClick={() => onAction(`/OutboundOrders/${row.id}/confirm`)}>Xác nhận</button>
                      <button className="ghost-btn" onClick={() => onAction(`/OutboundOrders/${row.id}/allocate`)}>Cấp phát</button>
                      <button className="ghost-btn" onClick={() => onAction(`/OutboundOrders/${row.id}/ship`)}>Xuất hàng</button>
                      <button className="ghost-btn" onClick={() => onAction(`/OutboundOrders/${row.id}/complete`)}>Hoàn thành</button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TransferTable({ rows, onAction }: { rows: TransferOrder[]; onAction: (url: string) => Promise<void> }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Số phiếu</th>
            <th>Từ kho</th>
            <th>Đến kho</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={6} className="empty">Chưa có dữ liệu.</td></tr>
          ) : rows.map((row) => (
            <tr key={row.id}>
              <td>{row.id}</td>
              <td>{row.orderNumber}</td>
              <td>{row.fromWarehouseId}</td>
              <td>{row.toWarehouseId}</td>
              <td><StatusBadge value={row.status} label={transferStatusMap[row.status] ?? `Trạng thái ${row.status}`} /></td>
              <td>
                <div className="action-group">
                  <button className="ghost-btn" onClick={() => onAction(`/TransferOrders/${row.id}/confirm`)}>Xác nhận</button>
                  <button className="ghost-btn" onClick={() => onAction(`/TransferOrders/${row.id}/ship`)}>Vận chuyển</button>
                  <button className="ghost-btn" onClick={() => onAction(`/TransferOrders/${row.id}/complete`)}>Hoàn thành</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AdjustmentTable({ rows, onAction }: { rows: AdjustmentDocument[]; onAction: (url: string) => Promise<void> }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Số chứng từ</th>
            <th>Kho</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={5} className="empty">Chưa có dữ liệu.</td></tr>
          ) : rows.map((row) => (
            <tr key={row.id}>
              <td>{row.id}</td>
              <td>{row.documentNumber}</td>
              <td>{row.warehouseId}</td>
              <td><StatusBadge value={row.status} label={adjustmentStatusMap[row.status] ?? `Trạng thái ${row.status}`} /></td>
              <td>
                <div className="action-group">
                  <button className="ghost-btn" onClick={() => onAction(`/AdjustmentDocuments/${row.id}/approve`)}>Duyệt</button>
                  <button className="ghost-btn" onClick={() => onAction(`/AdjustmentDocuments/${row.id}/complete`)}>Hoàn thành</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

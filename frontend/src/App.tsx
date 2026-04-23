import { useEffect, useState } from 'react';
import { Alert } from './components/common/Alert';
import { CrudSection } from './components/common/CrudSection';
import { LoginForm } from './components/auth/LoginForm';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { canApproveOperationalSteps, canManageMasterData, canManageUsers, roleMap, type ViewKey } from './config/constants';
import { useAsyncState } from './hooks/useAsyncState';
import { storage } from './lib/storage';
import { exportRowsToExcel } from './lib/exportExcel';
import { DashboardPage } from './pages/DashboardPage';
import { loginRequest, logoutRequest } from './services/authService';
import { WarehouseManagement } from './components/warehouse/WarehouseManagement';
import { LocationManagement } from './components/location/LocationManagement';
import { BatchManagement } from './components/batch/BatchManagement';
import { InventoryManagement } from './components/inventory/InventoryManagement';
import { InboundManagement } from './components/inbound/InboundManagement';
import { OutboundManagement } from './components/outbound/OutboundManagement';
import { TransferManagement } from './components/transfer/TransferManagement';
import { AdjustmentManagement } from './components/adjustment/AdjustmentManagement';
import { changeUserPasswordRequest, createUserRequest, fetchUsers, updateUserRequest } from './services/userService';
import {
  createProductRequest,
  deleteProductRequest,
  fetchDashboardData,
  getProductByIdRequest,
  updateProductRequest,
} from './services/wmsService';
import type { DashboardData, LoginCredentials, LookupMaps, User } from './types';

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
  kpi: null,
};

export default function App() {
  const [token, setToken] = useState(storage.getToken());
  const [role, setRole] = useState(storage.getRole() ?? '');
  const [activeView, setActiveView] = useState<ViewKey>('dashboard');
  const [loginForm, setLoginForm] = useState<LoginCredentials>({ username: 'admin', password: '123456' });
  const [dashboardData, setDashboardData] = useState<DashboardData>(emptyDashboardData);
  const [users, setUsers] = useState<User[]>([]);

  const [productForm, setProductForm] = useState({ skuCode: '', name: '', unitOfMeasure: 'PCS', isActive: true });
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<{ id: number; skuCode: string; name: string; unitOfMeasure: string; isActive: boolean } | null>(null);

  const [userForm, setUserForm] = useState({ username: '', password: '', role: 'Operator', isActive: true });
  const [passwordForm, setPasswordForm] = useState<Record<number, string>>({});

  const { loading, error, setBusy, handleError } = useAsyncState();
  const isAuthenticated = Boolean(token);
  const canManageMasters = canManageMasterData(role);
  const canApprove = canApproveOperationalSteps(role);
  const isAdmin = canManageUsers(role);

  const lookupMaps: LookupMaps = {
    productMap: new Map(dashboardData.products.map((item) => [item.id, item])),
    warehouseMap: new Map(dashboardData.warehouses.map((item) => [item.id, item])),
    locationMap: new Map(dashboardData.locations.map((item) => [item.id, item])),
    batchMap: new Map(dashboardData.batches.map((item) => [item.id, item])),
  };

  const resetProductForm = () => {
    setProductForm({ skuCode: '', name: '', unitOfMeasure: 'PCS', isActive: true });
    setEditingProductId(null);
  };

  const loadProductDetail = async (id: number) => {
    try {
      setBusy(true);
      const response = await getProductByIdRequest(id);
      setSelectedProduct(response.data);
      setBusy(false);
    } catch (error) {
      handleError(error);
    }
  };

  const startEditProduct = (product: { id: number; skuCode: string; name: string; unitOfMeasure: string; isActive: boolean }) => {
    setEditingProductId(product.id);
    setProductForm({
      skuCode: product.skuCode,
      name: product.name,
      unitOfMeasure: product.unitOfMeasure,
      isActive: product.isActive,
    });
  };

  const loadAll = async () => {
    try {
      setBusy(true);
      const data = await fetchDashboardData();
      setDashboardData(data);

      if (isAdmin) {
        const userData = await fetchUsers();
        setUsers(userData);
      } else {
        setUsers([]);
      }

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
    setUsers([]);
    setActiveView('dashboard');
  };

  const runAndReload = async (action: () => Promise<unknown>, reset?: () => void) => {
    try {
      setBusy(true);
      await action();
      reset?.();
      const data = await fetchDashboardData();
      setDashboardData(data);

      if (isAdmin) {
        const userData = await fetchUsers();
        setUsers(userData);
      }

      setBusy(false);
    } catch (error) {
      handleError(error);
    }
  };

  const exportCurrentViewToExcel = () => {
    const today = new Date().toISOString().slice(0, 10);

    switch (activeView) {
      case 'products':
        exportRowsToExcel(`san-pham-${today}`, dashboardData.products.map((item) => ({
          ID: item.id,
          SKU: item.skuCode,
          'Tên sản phẩm': item.name,
          'Đơn vị tính': item.unitOfMeasure,
          'Trạng thái': item.isActive ? 'Đang hoạt động' : 'Ngừng hoạt động',
        })));
        return;
      case 'warehouses':
        exportRowsToExcelCompatibleCsv(`kho-hang-${today}`, dashboardData.warehouses.map((item) => ({
          ID: item.id,
          'Mã': item.code,
          'Tên kho': item.name,
          'Địa chỉ': item.address,
          'Trạng thái': item.isActive ? 'Đang hoạt động' : 'Ngừng hoạt động',
        })));
        return;
      case 'locations':
        exportRowsToExcelCompatibleCsv(`vi-tri-${today}`, dashboardData.locations.map((item) => ({
          ID: item.id,
          Kho: lookupMaps.warehouseMap.get(item.warehouseId)?.code ?? item.warehouseId,
          Zone: item.zoneCode,
          Aisle: item.aisleCode,
          Rack: item.rackCode,
          Level: item.levelCode,
          Bin: item.binCode,
          'Bị khóa': item.isBlocked ? 'Có' : 'Không',
        })));
        return;
      case 'batches':
        exportRowsToExcelCompatibleCsv(`lo-hang-${today}`, dashboardData.batches.map((item) => ({
          ID: item.id,
          'Sản phẩm': lookupMaps.productMap.get(item.productId)?.name ?? item.productId,
          'Số lô': item.batchNumber,
          'Ngày sản xuất': item.manufactureDate ?? '',
          'Hạn sử dụng': item.expiryDate ?? '',
        })));
        return;
      case 'inventory':
        exportRowsToExcelCompatibleCsv(`ton-kho-${today}`, dashboardData.inventory.items.map((item) => ({
          ID: item.id,
          'Sản phẩm': lookupMaps.productMap.get(item.productId)?.name ?? item.productId,
          'Vị trí': lookupMaps.locationMap.get(item.locationId)?.binCode ?? item.locationId,
          'Lô hàng': item.batchId ? lookupMaps.batchMap.get(item.batchId)?.batchNumber ?? item.batchId : 'Không dùng lô',
          'Số lượng tồn': item.quantity,
          'Đã giữ chỗ': item.reservedQuantity,
          'Khả dụng': item.quantity - item.reservedQuantity,
        })));
        return;
      case 'inbound':
        exportRowsToExcelCompatibleCsv(`nhap-kho-${today}`, dashboardData.inbound.map((item) => ({
          ID: item.id,
          'Mã phiếu': item.orderNumber,
          Kho: lookupMaps.warehouseMap.get(item.warehouseId)?.code ?? item.warehouseId,
          'Trạng thái': item.status,
          'Ngày tạo': item.createdAt,
          'Ngày dự kiến': item.expectedDate ?? '',
        })));
        return;
      case 'outbound':
        exportRowsToExcelCompatibleCsv(`xuat-kho-${today}`, dashboardData.outbound.map((item) => ({
          ID: item.id,
          'Mã phiếu': item.orderNumber,
          Kho: lookupMaps.warehouseMap.get(item.warehouseId)?.code ?? item.warehouseId,
          'Trạng thái': item.status,
          'Ngày tạo': item.createdAt,
          'Ngày giao dự kiến': item.requiredShipDate ?? '',
        })));
        return;
      case 'transfer':
        exportRowsToExcelCompatibleCsv(`chuyen-kho-${today}`, dashboardData.transfer.items.map((item) => ({
          ID: item.id,
          'Mã phiếu': item.orderNumber,
          'Từ kho': lookupMaps.warehouseMap.get(item.fromWarehouseId)?.code ?? item.fromWarehouseId,
          'Đến kho': lookupMaps.warehouseMap.get(item.toWarehouseId)?.code ?? item.toWarehouseId,
          'Trạng thái': item.status,
          'Ngày tạo': item.createdAt,
        })));
        return;
      case 'adjustment':
        exportRowsToExcelCompatibleCsv(`dieu-chinh-${today}`, dashboardData.adjustment.items.map((item) => ({
          ID: item.id,
          'Số chứng từ': item.documentNumber,
          Kho: lookupMaps.warehouseMap.get(item.warehouseId)?.code ?? item.warehouseId,
          'Trạng thái': item.status,
          'Ngày tạo': item.createdAt,
        })));
        return;
      case 'users':
        exportRowsToExcelCompatibleCsv(`nguoi-dung-${today}`, users.map((item) => ({
          ID: item.id,
          'Tên đăng nhập': item.username,
          'Vai trò': roleMap[item.role] ?? item.role,
          'Trạng thái': item.isActive ? 'Đang hoạt động' : 'Ngừng hoạt động',
          'Ngày tạo': item.createdAt,
        })));
        return;
      default:
        window.alert('Màn hình hiện tại chưa hỗ trợ export Excel.');
    }
  };

  const submitProductForm = async () => {
    if (editingProductId) {
      await runAndReload(
        () => updateProductRequest(editingProductId, productForm),
        () => {
          resetProductForm();
          setSelectedProduct(null);
        },
      );
      return;
    }

    await runAndReload(() => createProductRequest(productForm), resetProductForm);
  };

  const removeProduct = async (productId: number) => {
    const confirmed = window.confirm('Bạn có chắc muốn xóa sản phẩm này không?');
    if (!confirmed) return;

    await runAndReload(() => deleteProductRequest(productId), () => {
      if (editingProductId === productId) {
        resetProductForm();
      }
      if (selectedProduct?.id === productId) {
        setSelectedProduct(null);
      }
    });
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
        <Topbar onRefresh={() => void loadAll()} onExportExcel={exportCurrentViewToExcel} loading={loading} />
        <Alert message={error} />

        {activeView === 'dashboard' && <DashboardPage data={dashboardData} />}

        {activeView === 'products' && (
          <CrudSection
            title="Sản phẩm"
            form={
              <div className="stack gap-md">
                <div className="form-grid">
                  <label>Mã SKU<input value={productForm.skuCode} onChange={(e) => setProductForm((prev) => ({ ...prev, skuCode: e.target.value }))} /></label>
                  <label>Tên sản phẩm<input value={productForm.name} onChange={(e) => setProductForm((prev) => ({ ...prev, name: e.target.value }))} /></label>
                  <label>Đơn vị tính<input value={productForm.unitOfMeasure} onChange={(e) => setProductForm((prev) => ({ ...prev, unitOfMeasure: e.target.value }))} /></label>
                  <label>Trạng thái<select value={productForm.isActive ? 'active' : 'inactive'} onChange={(e) => setProductForm((prev) => ({ ...prev, isActive: e.target.value === 'active' }))}><option value="active">Đang hoạt động</option><option value="inactive">Ngừng hoạt động</option></select></label>
                </div>
                {editingProductId && (
                  <div className="action-group">
                    <span>Đang chỉnh sửa sản phẩm ID #{editingProductId}</span>
                    <button className="ghost-btn" onClick={resetProductForm}>Hủy sửa</button>
                  </div>
                )}
                {selectedProduct && (
                  <div className="panel">
                    <h3>Chi tiết sản phẩm</h3>
                    <p><b>ID:</b> {selectedProduct.id}</p>
                    <p><b>SKU:</b> {selectedProduct.skuCode}</p>
                    <p><b>Tên:</b> {selectedProduct.name}</p>
                    <p><b>Đơn vị tính:</b> {selectedProduct.unitOfMeasure}</p>
                    <p><b>Trạng thái:</b> {selectedProduct.isActive ? 'Đang hoạt động' : 'Ngừng hoạt động'}</p>
                  </div>
                )}
              </div>
            }
            onSubmit={() => void submitProductForm()}
            actionLabel={editingProductId ? 'Cập nhật sản phẩm' : 'Tạo sản phẩm'}
            canCreate={canManageMasters}
            readOnlyMessage="Chỉ giám sát hoặc quản trị viên mới được tạo hoặc cập nhật sản phẩm."
            table={
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>SKU</th>
                      <th>Tên sản phẩm</th>
                      <th>Đơn vị tính</th>
                      <th>Kích hoạt</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboardData.products.length === 0 ? (
                      <tr><td colSpan={6} className="empty">Chưa có dữ liệu.</td></tr>
                    ) : dashboardData.products.map((p) => (
                      <tr key={p.id}>
                        <td>{p.id}</td>
                        <td>{p.skuCode}</td>
                        <td>{p.name}</td>
                        <td>{p.unitOfMeasure}</td>
                        <td>{p.isActive ? 'Có' : 'Không'}</td>
                        <td>
                          <div className="action-group">
                            <button className="ghost-btn" onClick={() => void loadProductDetail(p.id)}>Xem</button>
                            {canManageMasters && <button className="ghost-btn" onClick={() => startEditProduct(p)}>Sửa</button>}
                            {canManageMasters && <button className="ghost-btn" onClick={() => void removeProduct(p.id)}>Xóa</button>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            }
          />
        )}

        {activeView === 'warehouses' && (
          <WarehouseManagement
            warehouses={dashboardData.warehouses}
            canManage={canManageMasters}
            onReload={loadAll}
          />
        )}

        {activeView === 'locations' && (
          <LocationManagement
            locations={dashboardData.locations}
            warehouses={dashboardData.warehouses}
            canManage={canManageMasters}
            onReload={loadAll}
          />
        )}

        {activeView === 'batches' && (
          <BatchManagement
            batches={dashboardData.batches}
            products={dashboardData.products}
            canManage={canManageMasters}
            onReload={loadAll}
          />
        )}

        {activeView === 'inventory' && (
          <InventoryManagement
            inventory={dashboardData.inventory.items}
            products={dashboardData.products}
            locations={dashboardData.locations}
            batches={dashboardData.batches}
            canManage={canManageMasters}
            onReload={loadAll}
          />
        )}

        {activeView === 'inbound' && (
  <InboundManagement
    inboundOrders={dashboardData.inbound}
    warehouses={dashboardData.warehouses}
    products={dashboardData.products}
    batches={dashboardData.batches}
    canManage={canManageMasters}
    canApprove={canApprove}
    onReload={loadAll}
  />
)}
        {activeView === 'outbound' && (
          <OutboundManagement
            outboundOrders={dashboardData.outbound}
            warehouses={dashboardData.warehouses}
            products={dashboardData.products}
            canManage={canManageMasters}
            canApprove={canApprove}
            onReload={loadAll}
          />
        )}

        {activeView === 'transfer' && (
          <TransferManagement
            transferOrders={dashboardData.transfer.items}
            warehouses={dashboardData.warehouses}
            products={dashboardData.products}
            canManage={canManageMasters}
            canApprove={canApprove}
            onReload={loadAll}
          />
        )}

        {activeView === 'adjustment' && (
          <AdjustmentManagement
            adjustmentDocuments={dashboardData.adjustment.items}
            warehouses={dashboardData.warehouses}
            inventoryItems={dashboardData.inventory.items}
            products={dashboardData.products}
            locations={dashboardData.locations}
            canManage={canManageMasters}
            canApprove={canApprove}
            onReload={loadAll}
          />
        )}

        {activeView === 'users' && (
          <CrudSection
            title="Quản lý người dùng"
            form={
              <div className="form-grid">
                <label>Tên đăng nhập<input value={userForm.username} onChange={(e) => setUserForm((prev) => ({ ...prev, username: e.target.value }))} /></label>
                <label>Mật khẩu<input type="password" value={userForm.password} onChange={(e) => setUserForm((prev) => ({ ...prev, password: e.target.value }))} /></label>
                <label>Vai trò<select value={userForm.role} onChange={(e) => setUserForm((prev) => ({ ...prev, role: e.target.value }))}><option value="Operator">Nhân viên vận hành</option><option value="Supervisor">Giám sát</option><option value="Admin">Quản trị viên</option></select></label>
                <label>Trạng thái<select value={userForm.isActive ? 'active' : 'inactive'} onChange={(e) => setUserForm((prev) => ({ ...prev, isActive: e.target.value === 'active' }))}><option value="active">Đang hoạt động</option><option value="inactive">Ngừng hoạt động</option></select></label>
              </div>
            }
            onSubmit={() => void runAndReload(() => createUserRequest(userForm), () => setUserForm({ username: '', password: '', role: 'Operator', isActive: true }))}
            actionLabel="Tạo người dùng"
            canCreate={isAdmin}
            readOnlyMessage="Chỉ quản trị viên mới được quản lý người dùng."
            table={
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Tên đăng nhập</th>
                      <th>Vai trò</th>
                      <th>Trạng thái</th>
                      <th>Ngày tạo</th>
                      <th>Cập nhật quyền</th>
                      <th>Đổi mật khẩu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.length === 0 ? (
                      <tr><td colSpan={7} className="empty">Chưa có dữ liệu người dùng.</td></tr>
                    ) : users.map((user) => (
                      <tr key={user.id}>
                        <td>{user.id}</td>
                        <td>{user.username}</td>
                        <td>{roleMap[user.role] ?? user.role}</td>
                        <td>{user.isActive ? 'Đang hoạt động' : 'Ngừng hoạt động'}</td>
                        <td>{new Date(user.createdAt).toLocaleString('vi-VN')}</td>
                        <td>
                          <div className="action-group">
                            <select defaultValue={user.role} onChange={(e) => void runAndReload(() => updateUserRequest(user.id, { role: e.target.value, isActive: user.isActive }))}>
                              <option value="Operator">Operator</option>
                              <option value="Supervisor">Supervisor</option>
                              <option value="Admin">Admin</option>
                            </select>
                            <button className="ghost-btn" onClick={() => void runAndReload(() => updateUserRequest(user.id, { role: user.role, isActive: !user.isActive }))}>{user.isActive ? 'Khóa' : 'Mở khóa'}</button>
                          </div>
                        </td>
                        <td>
                          <div className="action-group">
                            <input type="password" placeholder="Mật khẩu mới" value={passwordForm[user.id] ?? ''} onChange={(e) => setPasswordForm((prev) => ({ ...prev, [user.id]: e.target.value }))} />
                            <button className="ghost-btn" onClick={() => void runAndReload(() => changeUserPasswordRequest(user.id, passwordForm[user.id] ?? ''), () => setPasswordForm((prev) => ({ ...prev, [user.id]: '' })))}>Lưu</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            }
          />
        )}
      </main>
    </div>
  );
}

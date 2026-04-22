import { useMemo, useState } from 'react';
import { CrudSection } from '../common/CrudSection';
import type { Warehouse } from '../../types';
import {
  createWarehouseRequest,
  getWarehouseByIdRequest,
  updateWarehouseRequest,
} from '../../services/warehouseService';

type WarehouseManagementProps = {
  warehouses: Warehouse[];
  canManage: boolean;
  onReload: () => Promise<void>;
};

type WarehouseForm = {
  code: string;
  name: string;
  address: string;
  isActive: boolean;
};

const emptyForm: WarehouseForm = {
  code: '',
  name: '',
  address: '',
  isActive: true,
};

export function WarehouseManagement({
  warehouses,
  canManage,
  onReload,
}: WarehouseManagementProps) {
  const [form, setForm] = useState<WarehouseForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sortedWarehouses = useMemo(
    () => [...warehouses].sort((a, b) => a.code.localeCompare(b.code)),
    [warehouses],
  );

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const extractError = (err: unknown) => {
    if (
      typeof err === 'object' &&
      err !== null &&
      'response' in err &&
      typeof (err as { response?: unknown }).response === 'object'
    ) {
      const response = (err as {
        response?: { data?: { detail?: string; title?: string } };
      }).response;

      return response?.data?.detail || response?.data?.title || 'Yêu cầu thất bại.';
    }

    return 'Yêu cầu thất bại.';
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError('');

      if (editingId) {
        await updateWarehouseRequest(editingId, form);
      } else {
        await createWarehouseRequest(form);
      }

      await onReload();
      resetForm();
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (id: number) => {
    try {
      setLoading(true);
      setError('');
      const data = await getWarehouseByIdRequest(id);
      setSelectedWarehouse(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (warehouse: Warehouse) => {
    setSelectedWarehouse(warehouse);
    setEditingId(warehouse.id);
    setForm({
      code: warehouse.code,
      name: warehouse.name,
      address: warehouse.address ?? '',
      isActive: warehouse.isActive,
    });
  };

  return (
    <CrudSection
      title="Kho hàng"
      actionLabel={editingId ? 'Cập nhật kho' : 'Tạo kho'}
      onSubmit={() => void handleSubmit()}
      canCreate={canManage}
      readOnlyMessage="Chỉ giám sát hoặc quản trị viên mới được tạo và cập nhật kho."
      form={
        <div className="stack gap-md">
          {error && <div className="alert error">{error}</div>}

          <div className="form-grid">
            <label>
              Mã kho
              <input
                value={form.code}
                onChange={(e) => setForm((prev) => ({ ...prev, code: e.target.value }))}
                placeholder="VD: WH-HCM"
              />
            </label>

            <label>
              Tên kho
              <input
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="VD: Kho Hồ Chí Minh"
              />
            </label>

            <label>
              Địa chỉ
              <input
                value={form.address}
                onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                placeholder="Nhập địa chỉ kho"
              />
            </label>

            <label>
              Trạng thái
              <select
                value={form.isActive ? 'active' : 'inactive'}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    isActive: e.target.value === 'active',
                  }))
                }
              >
                <option value="active">Đang hoạt động</option>
                <option value="inactive">Ngừng hoạt động</option>
              </select>
            </label>
          </div>

          {editingId && (
            <div className="action-group">
              <span>Đang chỉnh sửa kho ID #{editingId}</span>
              <button
                type="button"
                className="ghost-btn"
                onClick={resetForm}
                disabled={loading}
              >
                Hủy sửa
              </button>
            </div>
          )}

          {selectedWarehouse && (
            <div className="panel">
              <h3>Chi tiết kho</h3>
              <p><b>ID:</b> {selectedWarehouse.id}</p>
              <p><b>Mã kho:</b> {selectedWarehouse.code}</p>
              <p><b>Tên kho:</b> {selectedWarehouse.name}</p>
              <p><b>Địa chỉ:</b> {selectedWarehouse.address || '-'}</p>
              <p><b>Trạng thái:</b> {selectedWarehouse.isActive ? 'Đang hoạt động' : 'Ngừng hoạt động'}</p>
            </div>
          )}
        </div>
      }
      table={
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Mã kho</th>
                <th>Tên kho</th>
                <th>Địa chỉ</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {sortedWarehouses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty">Chưa có dữ liệu.</td>
                </tr>
              ) : (
                sortedWarehouses.map((warehouse) => (
                  <tr key={warehouse.id}>
                    <td>{warehouse.id}</td>
                    <td>{warehouse.code}</td>
                    <td>{warehouse.name}</td>
                    <td>{warehouse.address || '-'}</td>
                    <td>{warehouse.isActive ? 'Có' : 'Không'}</td>
                    <td>
                      <div className="action-group">
                        <button
                          type="button"
                          className="ghost-btn"
                          onClick={() => void handleView(warehouse.id)}
                        >
                          Xem
                        </button>

                        {canManage && (
                          <button
                            type="button"
                            className="ghost-btn"
                            onClick={() => handleEdit(warehouse)}
                          >
                            Sửa
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      }
    />
  );
}
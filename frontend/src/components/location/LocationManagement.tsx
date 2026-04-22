import { useMemo, useState } from 'react';
import { CrudSection } from '../common/CrudSection';
import type { Location, Warehouse } from '../../types';
import {
  createLocationRequest,
  getLocationByIdRequest,
  updateLocationRequest,
} from '../../services/locationService';

type Props = {
  locations: Location[];
  warehouses: Warehouse[];
  canManage: boolean;
  onReload: () => Promise<void>;
};

type LocationForm = {
  warehouseId: string;
  zoneCode: string;
  aisleCode: string;
  rackCode: string;
  levelCode: string;
  binCode: string;
  isBlocked: boolean;
};

const emptyForm: LocationForm = {
  warehouseId: '',
  zoneCode: 'Z1',
  aisleCode: 'A1',
  rackCode: 'R1',
  levelCode: 'L1',
  binCode: '',
  isBlocked: false,
};

export function LocationManagement({
  locations,
  warehouses,
  canManage,
  onReload,
}: Props) {
  const [form, setForm] = useState<LocationForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selected, setSelected] = useState<Location | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sortedLocations = useMemo(
    () => [...locations].sort((a, b) => a.id - b.id),
    [locations]
  );

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const extractError = (err: unknown) => {
    if (
      typeof err === 'object' &&
      err !== null &&
      'response' in err
    ) {
      const res = (err as any).response;
      return res?.data?.detail || res?.data?.title || 'Yêu cầu thất bại.';
    }
    return 'Yêu cầu thất bại.';
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError('');

      const payload = {
        ...form,
        warehouseId: Number(form.warehouseId),
      };

      if (editingId) {
        await updateLocationRequest(editingId, payload);
      } else {
        await createLocationRequest(payload);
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
      const res = await getLocationByIdRequest(id);
      setSelected(res.data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (loc: Location) => {
    setSelected(loc);
    setEditingId(loc.id);

    setForm({
      warehouseId: String(loc.warehouseId),
      zoneCode: loc.zoneCode,
      aisleCode: loc.aisleCode,
      rackCode: loc.rackCode,
      levelCode: loc.levelCode,
      binCode: loc.binCode,
      isBlocked: loc.isBlocked,
    });
  };

  const warehouseLabel = (id: number) => {
    const w = warehouses.find((x) => x.id === id);
    return w ? `${w.code} - ${w.name}` : `#${id}`;
  };

  return (
    <CrudSection
      title="Vị trí lưu trữ"
      actionLabel={editingId ? 'Cập nhật vị trí' : 'Tạo vị trí'}
      onSubmit={() => void handleSubmit()}
      canCreate={canManage}
      readOnlyMessage="Chỉ giám sát hoặc quản trị viên mới được thao tác."
      form={
        <div className="stack gap-md">
          {error && <div className="alert error">{error}</div>}

          <div className="form-grid">
            <label>
              Kho
              <select
                value={form.warehouseId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, warehouseId: e.target.value }))
                }
              >
                <option value="">Chọn kho</option>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.code}
                  </option>
                ))}
              </select>
            </label>

            <label>Zone<input value={form.zoneCode} onChange={(e) => setForm({ ...form, zoneCode: e.target.value })} /></label>
            <label>Aisle<input value={form.aisleCode} onChange={(e) => setForm({ ...form, aisleCode: e.target.value })} /></label>
            <label>Rack<input value={form.rackCode} onChange={(e) => setForm({ ...form, rackCode: e.target.value })} /></label>
            <label>Level<input value={form.levelCode} onChange={(e) => setForm({ ...form, levelCode: e.target.value })} /></label>
            <label>Bin<input value={form.binCode} onChange={(e) => setForm({ ...form, binCode: e.target.value })} /></label>

            <label>
              Trạng thái
              <select
                value={form.isBlocked ? 'blocked' : 'open'}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    isBlocked: e.target.value === 'blocked',
                  }))
                }
              >
                <option value="open">Hoạt động</option>
                <option value="blocked">Bị khóa</option>
              </select>
            </label>
          </div>

          {editingId && (
            <div className="action-group">
              <span>Đang chỉnh sửa ID #{editingId}</span>
              <button className="ghost-btn" onClick={resetForm} disabled={loading}>
                Hủy
              </button>
            </div>
          )}

          {selected && (
            <div className="panel">
              <h3>Chi tiết vị trí</h3>
              <p><b>ID:</b> {selected.id}</p>
              <p><b>Kho:</b> {warehouseLabel(selected.warehouseId)}</p>
              <p><b>Zone:</b> {selected.zoneCode}</p>
              <p><b>Aisle:</b> {selected.aisleCode}</p>
              <p><b>Rack:</b> {selected.rackCode}</p>
              <p><b>Level:</b> {selected.levelCode}</p>
              <p><b>Bin:</b> {selected.binCode}</p>
              <p><b>Trạng thái:</b> {selected.isBlocked ? 'Bị khóa' : 'Hoạt động'}</p>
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
                <th>Kho</th>
                <th>Zone</th>
                <th>Aisle</th>
                <th>Rack</th>
                <th>Level</th>
                <th>Bin</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {sortedLocations.length === 0 ? (
                <tr>
                  <td colSpan={9} className="empty">Chưa có dữ liệu.</td>
                </tr>
              ) : (
                sortedLocations.map((l) => (
                  <tr key={l.id}>
                    <td>{l.id}</td>
                    <td>{warehouseLabel(l.warehouseId)}</td>
                    <td>{l.zoneCode}</td>
                    <td>{l.aisleCode}</td>
                    <td>{l.rackCode}</td>
                    <td>{l.levelCode}</td>
                    <td>{l.binCode}</td>
                    <td>{l.isBlocked ? 'Có' : 'Không'}</td>
                    <td>
                      <div className="action-group">
                        <button className="ghost-btn" onClick={() => void handleView(l.id)}>
                          Xem
                        </button>

                        {canManage && (
                          <button className="ghost-btn" onClick={() => handleEdit(l)}>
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
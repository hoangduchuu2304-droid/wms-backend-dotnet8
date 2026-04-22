import { useState } from 'react';
import { CrudSection } from '../common/CrudSection';
import type { InventoryItem, Product, Location, Batch } from '../../types';
import {
  createInventoryRequest,
  getInventoryByIdRequest,
} from '../../services/inventoryService';

type Props = {
  inventory: InventoryItem[];
  products: Product[];
  locations: Location[];
  batches: Batch[];
  canManage: boolean;
  onReload: () => Promise<void>;
};

type Form = {
  productId: number;
  locationId: number;
  batchId?: number | null;
  quantity: number;
  reservedQuantity: number;
};

const emptyForm: Form = {
  productId: 0,
  locationId: 0,
  batchId: null,
  quantity: 0,
  reservedQuantity: 0,
};

export function InventoryManagement({
  inventory,
  products,
  locations,
  batches,
  canManage,
  onReload,
}: Props) {
  const [form, setForm] = useState<Form>(emptyForm);
  const [selected, setSelected] = useState<InventoryItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const extractError = (err: unknown) => {
    if (typeof err === 'object' && err !== null && 'response' in err) {
      const r = (err as any).response;
      return r?.data?.detail || r?.data?.title || 'Lỗi';
    }
    return 'Lỗi';
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError('');
      await createInventoryRequest(form);
      await onReload();
      setForm(emptyForm);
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
      const data = await getInventoryByIdRequest(id);
      setSelected(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const getName = (id: number, list: any[], field: string) =>
    list.find(x => x.id === id)?.[field] || id;

  return (
    <CrudSection
      title="Quản lý tồn kho"
      actionLabel="Tạo tồn kho"
      onSubmit={() => void handleSubmit()}
      canCreate={canManage}
      readOnlyMessage="Chỉ Supervisor/Admin mới được tạo tồn kho."
      form={
        <div className="stack gap-md">
          {error && <div className="alert error">{error}</div>}

          <div className="form-grid">
            <label>
              Sản phẩm
              <select
                value={form.productId}
                onChange={(e) =>
                  setForm({ ...form, productId: Number(e.target.value) })
                }
              >
                <option value={0}>-- chọn --</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Vị trí
              <select
                value={form.locationId}
                onChange={(e) =>
                  setForm({ ...form, locationId: Number(e.target.value) })
                }
              >
                <option value={0}>-- chọn --</option>
                {locations.map(l => (
                  <option key={l.id} value={l.id}>
                    {l.binCode}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Batch
              <select
                value={form.batchId ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    batchId: e.target.value ? Number(e.target.value) : null,
                  })
                }
              >
                <option value="">Không có</option>
                {batches.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.batchNumber}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Số lượng
              <input
                type="number"
                value={form.quantity}
                onChange={(e) =>
                  setForm({ ...form, quantity: Number(e.target.value) })
                }
              />
            </label>

            <label>
              Reserved
              <input
                type="number"
                value={form.reservedQuantity}
                onChange={(e) =>
                  setForm({
                    ...form,
                    reservedQuantity: Number(e.target.value),
                  })
                }
              />
            </label>
          </div>

          {selected && (
            <div className="panel">
              <h3>Chi tiết tồn kho</h3>
              <p><b>ID:</b> {selected.id}</p>
              <p><b>Sản phẩm:</b> {getName(selected.productId, products, 'name')}</p>
              <p><b>Vị trí:</b> {getName(selected.locationId, locations, 'binCode')}</p>
              <p><b>Batch:</b> {selected.batchId ?? 'Không có'}</p>
              <p><b>Số lượng:</b> {selected.quantity}</p>
              <p><b>Reserved:</b> {selected.reservedQuantity}</p>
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
                <th>Sản phẩm</th>
                <th>Vị trí</th>
                <th>Batch</th>
                <th>Qty</th>
                <th>Reserved</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {inventory.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty">Không có dữ liệu</td>
                </tr>
              ) : (
                inventory.map(i => (
                  <tr key={i.id}>
                    <td>{i.id}</td>
                    <td>{getName(i.productId, products, 'name')}</td>
                    <td>{getName(i.locationId, locations, 'binCode')}</td>
                    <td>{i.batchId ?? '-'}</td>
                    <td>{i.quantity}</td>
                    <td>{i.reservedQuantity}</td>
                    <td>
                      <button
                        className="ghost-btn"
                        onClick={() => void handleView(i.id)}
                      >
                        Xem
                      </button>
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
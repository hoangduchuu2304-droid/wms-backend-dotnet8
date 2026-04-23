import { useMemo, useState } from 'react';
import { CrudSection } from '../common/CrudSection';
import { formatStatus } from '../../lib/format';
import type {
  AdjustmentDocument,
  InventoryItem,
  Product,
  Warehouse,
  Location,
} from '../../types';
import {
  approveAdjustmentRequest,
  completeAdjustmentRequest,
  createAdjustmentRequest,
  getAdjustmentByIdRequest,
} from '../../services/adjustmentService';

type Props = {
  adjustmentDocuments: AdjustmentDocument[];
  warehouses: Warehouse[];
  inventoryItems: InventoryItem[];
  products: Product[];
  locations: Location[];
  canManage: boolean;
  canApprove: boolean;
  onReload: () => Promise<void>;
};

type LineForm = {
  inventoryItemId: number;
  quantityDelta: number;
};

type Form = {
  documentNumber: string;
  warehouseId: number;
  reasonCodeId: number | null;
  lines: LineForm[];
};

const emptyForm: Form = {
  documentNumber: '',
  warehouseId: 0,
  reasonCodeId: null,
  lines: [{ inventoryItemId: 0, quantityDelta: 0 }],
};

export function AdjustmentManagement({
  adjustmentDocuments,
  warehouses,
  inventoryItems,
  products,
  locations,
  canManage,
  canApprove,
  onReload,
}: Props) {
  const [form, setForm] = useState<Form>(emptyForm);
  const [selected, setSelected] = useState<AdjustmentDocument | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const warehouseMap = useMemo(
    () => new Map(warehouses.map((w) => [w.id, w])),
    [warehouses],
  );

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products],
  );

  const locationMap = useMemo(
    () => new Map(locations.map((l) => [l.id, l])),
    [locations],
  );

  const inventoryMap = useMemo(
    () => new Map(inventoryItems.map((i) => [i.id, i])),
    [inventoryItems],
  );

  const formatDate = (value?: string | null) => value?.slice(0, 10) ?? '-';

  const inventoryLabel = (inventoryItemId: number) => {
    const item = inventoryMap.get(inventoryItemId);
    if (!item) return `#${inventoryItemId}`;

    const product = productMap.get(item.productId);
    const location = locationMap.get(item.locationId);

    return `${product?.skuCode ?? ''} - ${product?.name ?? ''} / ${location?.binCode ?? `#${item.locationId}`}`;
  };

  const sorted = useMemo(
    () => [...adjustmentDocuments].sort((a, b) => Number(b.id) - Number(a.id)),
    [adjustmentDocuments],
  );

  const extractError = (err: unknown) => {
    if (typeof err === 'object' && err !== null && 'response' in err) {
      const res = (err as any).response;
      return res?.data?.detail || res?.data?.title || 'Lỗi';
    }
    return 'Lỗi';
  };

  const resetForm = () => {
    setForm(emptyForm);
  };

  const validateForm = () => {
    if (!form.documentNumber.trim()) return 'Số chứng từ là bắt buộc.';
    if (!form.warehouseId) return 'Bạn phải chọn kho.';
    if (form.lines.length === 0) return 'Phiếu điều chỉnh phải có ít nhất 1 dòng.';

    for (const line of form.lines) {
      if (!line.inventoryItemId) return 'Bạn phải chọn dòng tồn kho cho tất cả dòng.';
      if (line.quantityDelta === 0) return 'Số lượng điều chỉnh không được bằng 0.';
    }

    return '';
  };

  const refreshSelectedIfNeeded = async (id: number) => {
    if (selected?.id === id) {
      const refreshed = await getAdjustmentByIdRequest(id);
      setSelected(refreshed);
    }
  };

  const handleCreate = async () => {
    try {
      setLoading(true);
      setError('');

      const validationMessage = validateForm();
      if (validationMessage) {
        setError(validationMessage);
        return;
      }

      await createAdjustmentRequest({
        documentNumber: form.documentNumber.trim(),
        warehouseId: form.warehouseId,
        reasonCodeId: form.reasonCodeId ?? null,
        lines: form.lines.map((line) => ({
          inventoryItemId: line.inventoryItemId,
          quantityDelta: line.quantityDelta,
        })),
      });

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
      const data = await getAdjustmentByIdRequest(id);
      setSelected(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: number) => {
    try {
      setLoading(true);
      setError('');
      await approveAdjustmentRequest(id);
      await onReload();
      await refreshSelectedIfNeeded(id);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (id: number) => {
    try {
      setLoading(true);
      setError('');
      await completeAdjustmentRequest(id);
      await onReload();
      await refreshSelectedIfNeeded(id);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const updateLine = (index: number, field: keyof LineForm, value: number) => {
    const newLines = [...form.lines];
    newLines[index] = { ...newLines[index], [field]: value };
    setForm((prev) => ({ ...prev, lines: newLines }));
  };

  const addLine = () => {
    setForm((prev) => ({
      ...prev,
      lines: [...prev.lines, { inventoryItemId: 0, quantityDelta: 0 }],
    }));
  };

  const removeLine = (index: number) => {
    setForm((prev) => ({
      ...prev,
      lines: prev.lines.filter((_, i) => i !== index),
    }));
  };

  return (
    <CrudSection
      title="Điều chỉnh tồn kho"
      actionLabel={loading ? 'Đang xử lý...' : 'Tạo phiếu điều chỉnh'}
      onSubmit={() => void handleCreate()}
      canCreate={canManage && !loading}
      readOnlyMessage="Chỉ Supervisor/Admin mới được tạo phiếu điều chỉnh."
      form={
        <div className="stack gap-md">
          {error && <div className="alert error">{error}</div>}

          <div className="form-grid">
            <label>
              Số chứng từ
              <input
                value={form.documentNumber}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, documentNumber: e.target.value }))
                }
              />
            </label>

            <label>
              Kho
              <select
                value={form.warehouseId}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, warehouseId: Number(e.target.value) }))
                }
              >
                <option value={0}>Chọn kho</option>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.code} - {w.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <h4>Dòng điều chỉnh</h4>

          {form.lines.map((line, idx) => (
            <div key={idx} className="form-grid">
              <select
                value={line.inventoryItemId}
                onChange={(e) =>
                  updateLine(idx, 'inventoryItemId', Number(e.target.value))
                }
              >
                <option value={0}>Chọn dòng tồn kho</option>
                {inventoryItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {inventoryLabel(item.id)}
                  </option>
                ))}
              </select>

              <input
                type="number"
                placeholder="Số lượng điều chỉnh"
                value={line.quantityDelta}
                onChange={(e) =>
                  updateLine(idx, 'quantityDelta', Number(e.target.value))
                }
              />

              <button
                type="button"
                className="ghost-btn"
                onClick={() => removeLine(idx)}
                disabled={loading || form.lines.length === 1}
              >
                Xóa dòng
              </button>
            </div>
          ))}

          <button
            type="button"
            className="ghost-btn"
            onClick={addLine}
            disabled={loading}
          >
            + Thêm dòng
          </button>

          {selected && (
            <div className="panel">
              <h3>Chi tiết phiếu điều chỉnh</h3>
              <p><b>ID:</b> {selected.id}</p>
              <p><b>Số chứng từ:</b> {selected.documentNumber}</p>
              <p><b>Kho:</b> {warehouseMap.get(selected.warehouseId)?.code} - {warehouseMap.get(selected.warehouseId)?.name}</p>
              <p><b>Trạng thái:</b> {selected.status} - {formatStatus('adjustment', selected.status)}</p>
              <p><b>Ngày tạo:</b> {formatDate(selected.createdAt)}</p>

              <h4>Dòng điều chỉnh</h4>
              {selected.lines.map((l) => (
                <div key={l.id}>
                  Tồn kho: {inventoryLabel(l.inventoryItemId)}
                  {' | '}
                  Chênh lệch: {l.quantityDelta}
                </div>
              ))}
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
                <th>Số chứng từ</th>
                <th>Kho</th>
                <th>Trạng thái</th>
                <th>Ngày tạo</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty">Chưa có dữ liệu</td>
                </tr>
              ) : (
                sorted.map((o) => (
                  <tr key={o.id}>
                    <td>{o.id}</td>
                    <td>{o.documentNumber}</td>
                    <td>{warehouseMap.get(o.warehouseId)?.code} - {warehouseMap.get(o.warehouseId)?.name}</td>
                    <td>{o.status} - {formatStatus('adjustment', o.status)}</td>
                    <td>{formatDate(o.createdAt)}</td>
                    <td>
                      <div className="action-group">
                        <button
                          className="ghost-btn"
                          onClick={() => void handleView(o.id)}
                          disabled={loading}
                        >
                          Xem
                        </button>

                        {o.status === 1 && canApprove && (
                          <button
                            className="ghost-btn"
                            onClick={() => void handleApprove(o.id)}
                            disabled={loading}
                          >
                            Duyệt
                          </button>
                        )}

                        {o.status === 2 && canApprove && (
                          <button
                            className="ghost-btn"
                            onClick={() => void handleComplete(o.id)}
                            disabled={loading}
                          >
                            Hoàn thành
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
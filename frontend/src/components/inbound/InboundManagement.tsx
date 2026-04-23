import { useMemo, useState } from 'react';
import { CrudSection } from '../common/CrudSection';
import { formatStatus } from '../../lib/format';
import type { InboundOrder, Warehouse, Product, Batch } from '../../types';
import {
  getInboundByIdRequest,
  createInboundRequest,
  confirmInboundRequest,
  receiveInboundRequest,
  completeInboundRequest,
} from '../../services/inboundService';

type Props = {
  inboundOrders: InboundOrder[];
  warehouses: Warehouse[];
  products: Product[];
  batches?: Batch[];
  canManage: boolean;
  canApprove: boolean;
  onReload: () => Promise<void>;
};

type LineForm = {
  productId: number;
  orderedQty: number;
  batchId: number | null;
  condition: number;
};

type Form = {
  orderNumber: string;
  warehouseId: number;
  expectedDate: string;
  lines: LineForm[];
};

const emptyForm: Form = {
  orderNumber: '',
  warehouseId: 0,
  expectedDate: '',
  lines: [{ productId: 0, orderedQty: 0, batchId: null, condition: 0 }],
};

export function InboundManagement({
  inboundOrders,
  warehouses,
  products,
  batches = [],
  canManage,
  canApprove,
  onReload,
}: Props) {
  const [form, setForm] = useState<Form>(emptyForm);
  const [selected, setSelected] = useState<InboundOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products],
  );

  const warehouseMap = useMemo(
    () => new Map(warehouses.map((w) => [w.id, w])),
    [warehouses],
  );

  const batchMap = useMemo(
    () => new Map(batches.map((b) => [b.id, b])),
    [batches],
  );

  const formatDate = (value?: string | null) => value?.slice(0, 10) ?? '-';

  const sorted = useMemo(
    () => [...inboundOrders].sort((a, b) => Number(b.id) - Number(a.id)),
    [inboundOrders],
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
    if (!form.orderNumber.trim()) return 'Mã phiếu là bắt buộc.';
    if (!form.warehouseId) return 'Bạn phải chọn kho.';
    if (form.lines.length === 0) return 'Phiếu nhập phải có ít nhất 1 dòng hàng.';

    for (const line of form.lines) {
      if (!line.productId) return 'Bạn phải chọn sản phẩm cho tất cả dòng hàng.';
      if (line.orderedQty <= 0) return 'Số lượng phải lớn hơn 0.';
    }

    return '';
  };

  const refreshSelectedIfNeeded = async (id: number) => {
    if (selected?.id === id) {
      const refreshed = await getInboundByIdRequest(id);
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

      await createInboundRequest({
        orderNumber: form.orderNumber.trim(),
        warehouseId: form.warehouseId,
        expectedDate: form.expectedDate || null,
        partnerId: null,
        lines: form.lines.map((line) => ({
          productId: line.productId,
          orderedQty: line.orderedQty,
          batchId: line.batchId ?? null,
          condition: line.condition,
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
      const data = await getInboundByIdRequest(id);
      setSelected(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (id: number) => {
    try {
      setLoading(true);
      setError('');
      await confirmInboundRequest(id);
      await onReload();
      await refreshSelectedIfNeeded(id);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReceive = async (id: number) => {
    try {
      setLoading(true);
      setError('');
      await receiveInboundRequest(id);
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
      await completeInboundRequest(id);
      await onReload();
      await refreshSelectedIfNeeded(id);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const updateLine = <K extends keyof LineForm>(index: number, field: K, value: LineForm[K]) => {
    const newLines = [...form.lines];
    newLines[index] = { ...newLines[index], [field]: value };
    setForm((prev) => ({ ...prev, lines: newLines }));
  };

  const addLine = () => {
    setForm((prev) => ({
      ...prev,
      lines: [
        ...prev.lines,
        { productId: 0, orderedQty: 0, batchId: null, condition: 0 },
      ],
    }));
  };

  const removeLine = (index: number) => {
    setForm((prev) => ({
      ...prev,
      lines: prev.lines.filter((_, i) => i !== index),
    }));
  };

  const getConditionLabel = (condition?: number) => {
    switch (condition) {
      case 0:
        return 'Tốt';
      case 1:
        return 'Hư hỏng';
      case 2:
        return 'Cách ly';
      default:
        return `${condition ?? 0}`;
    }
  };

  return (
    <CrudSection
      title="Nhập kho"
      actionLabel={loading ? 'Đang xử lý...' : 'Tạo phiếu nhập'}
      onSubmit={() => void handleCreate()}
      canCreate={canManage && !loading}
      readOnlyMessage="Chỉ Supervisor/Admin mới thao tác."
      form={
        <div className="stack gap-md">
          {error && <div className="alert error">{error}</div>}

          <div className="form-grid">
            <label>
              Mã phiếu
              <input
                value={form.orderNumber}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, orderNumber: e.target.value }))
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

            <label>
              Ngày dự kiến
              <input
                type="date"
                value={form.expectedDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, expectedDate: e.target.value }))
                }
              />
            </label>
          </div>

          <h4>Danh sách sản phẩm</h4>

          {form.lines.map((line, idx) => {
            const filteredBatches = batches.filter((b) => b.productId === line.productId);

            return (
              <div key={idx} className="form-grid">
                <select
                  value={line.productId}
                  onChange={(e) =>
                    updateLine(idx, 'productId', Number(e.target.value))
                  }
                >
                  <option value={0}>Chọn sản phẩm</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.skuCode} - {p.name}
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  placeholder="Số lượng"
                  min={1}
                  value={line.orderedQty}
                  onChange={(e) =>
                    updateLine(idx, 'orderedQty', Number(e.target.value))
                  }
                />

                <select
                  value={line.batchId ?? ''}
                  onChange={(e) =>
                    updateLine(
                      idx,
                      'batchId',
                      e.target.value ? Number(e.target.value) : null,
                    )
                  }
                >
                  <option value="">Không dùng lô</option>
                  {filteredBatches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.batchNumber}
                    </option>
                  ))}
                </select>

                <select
                  value={line.condition}
                  onChange={(e) =>
                    updateLine(idx, 'condition', Number(e.target.value))
                  }
                >
                  <option value={0}>Tốt</option>
                  <option value={1}>Hư hỏng</option>
                  <option value={2}>Cách ly</option>
                </select>

                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => removeLine(idx)}
                  disabled={loading || form.lines.length === 1}
                >
                  Xóa dòng
                </button>
              </div>
            );
          })}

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
              <h3>Chi tiết phiếu</h3>
              <p><b>ID:</b> {selected.id}</p>
              <p><b>Mã:</b> {selected.orderNumber}</p>
              <p>
                <b>Kho:</b> {warehouseMap.get(selected.warehouseId)?.code} -{' '}
                {warehouseMap.get(selected.warehouseId)?.name}
              </p>
              <p>
                <b>Trạng thái:</b> {selected.status} - {formatStatus('inbound', selected.status)}
              </p>
              <p><b>Ngày tạo:</b> {formatDate(selected.createdAt)}</p>
              <p><b>Ngày dự kiến:</b> {formatDate(selected.expectedDate)}</p>

              <h4>Dòng hàng</h4>
              {selected.lines.map((l) => (
                <div key={l.id}>
                  SP: {productMap.get(l.productId)?.skuCode} - {productMap.get(l.productId)?.name}
                  {' | '}
                  SL đặt: {l.orderedQty}
                  {' | '}
                  Đã nhận: {l.receivedQty}
                  {' | '}
                  Lô: {l.batchId ? batchMap.get(l.batchId)?.batchNumber ?? `#${l.batchId}` : 'Không dùng lô'}
                  {' | '}
                  Tình trạng: {getConditionLabel(l.condition)}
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
                <th>Mã</th>
                <th>Kho</th>
                <th>Trạng thái</th>
                <th>Ngày tạo</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty">
                    Chưa có dữ liệu
                  </td>
                </tr>
              ) : (
                sorted.map((o) => (
                  <tr key={o.id}>
                    <td>{o.id}</td>
                    <td>{o.orderNumber}</td>
                    <td>{warehouseMap.get(o.warehouseId)?.code} - {warehouseMap.get(o.warehouseId)?.name}</td>
                    <td>{o.status} - {formatStatus('inbound', o.status)}</td>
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
                            onClick={() => void handleConfirm(o.id)}
                            disabled={loading}
                          >
                            Xác nhận
                          </button>
                        )}

                        {(o.status === 2 || o.status === 4) && canApprove && (
                          <button
                            className="ghost-btn"
                            onClick={() => void handleReceive(o.id)}
                            disabled={loading}
                          >
                            Nhận hàng
                          </button>
                        )}

                        {o.status === 5 && canApprove && (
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
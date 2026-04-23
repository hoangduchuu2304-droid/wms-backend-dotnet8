import { useMemo, useState } from 'react';
import { CrudSection } from '../common/CrudSection';
import { formatStatus } from '../../lib/format';
import type { OutboundOrder, Product, Warehouse } from '../../types';
import {
  allocateOutboundRequest,
  completeOutboundRequest,
  confirmOutboundRequest,
  createOutboundRequest,
  getOutboundByIdRequest,
  shipOutboundRequest,
} from '../../services/outboundService';

type Props = {
  outboundOrders: OutboundOrder[];
  warehouses: Warehouse[];
  products: Product[];
  canManage: boolean;
  canApprove: boolean;
  onReload: () => Promise<void>;
};

type LineForm = {
  productId: number;
  requestedQty: number;
};

type Form = {
  orderNumber: string;
  warehouseId: number;
  requiredShipDate: string;
  lines: LineForm[];
};

const emptyForm: Form = {
  orderNumber: '',
  warehouseId: 0,
  requiredShipDate: '',
  lines: [{ productId: 0, requestedQty: 0 }],
};

export function OutboundManagement({
  outboundOrders,
  warehouses,
  products,
  canManage,
  canApprove,
  onReload,
}: Props) {
  const [form, setForm] = useState<Form>(emptyForm);
  const [selected, setSelected] = useState<OutboundOrder | null>(null);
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

  const formatDate = (value?: string | null) => value?.slice(0, 10) ?? '-';

  const sorted = useMemo(
    () => [...outboundOrders].sort((a, b) => Number(b.id) - Number(a.id)),
    [outboundOrders],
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
    if (form.lines.length === 0) return 'Phiếu xuất phải có ít nhất 1 dòng hàng.';

    for (const line of form.lines) {
      if (!line.productId) return 'Bạn phải chọn sản phẩm cho tất cả dòng hàng.';
      if (line.requestedQty <= 0) return 'Số lượng yêu cầu phải lớn hơn 0.';
    }

    return '';
  };

  const refreshSelectedIfNeeded = async (id: number) => {
    if (selected?.id === id) {
      const refreshed = await getOutboundByIdRequest(id);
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

      await createOutboundRequest({
        orderNumber: form.orderNumber.trim(),
        warehouseId: form.warehouseId,
        partnerId: null,
        requiredShipDate: form.requiredShipDate || null,
        lines: form.lines.map((line) => ({
          productId: line.productId,
          requestedQty: line.requestedQty,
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
      const data = await getOutboundByIdRequest(id);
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
      await confirmOutboundRequest(id);
      await onReload();
      await refreshSelectedIfNeeded(id);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleAllocate = async (id: number) => {
    try {
      setLoading(true);
      setError('');
      await allocateOutboundRequest(id);
      await onReload();
      await refreshSelectedIfNeeded(id);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleShip = async (id: number) => {
    try {
      setLoading(true);
      setError('');
      await shipOutboundRequest(id);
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
      await completeOutboundRequest(id);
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
      lines: [...prev.lines, { productId: 0, requestedQty: 0 }],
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
      title="Xuất kho"
      actionLabel={loading ? 'Đang xử lý...' : 'Tạo phiếu xuất'}
      onSubmit={() => void handleCreate()}
      canCreate={canManage && !loading}
      readOnlyMessage="Chỉ Supervisor/Admin mới thao tác tạo phiếu xuất."
      form={
        <div className="stack gap-md">
          {error && <div className="alert error">{error}</div>}

          <div className="form-grid">
            <label>
              Mã phiếu
              <input
                value={form.orderNumber}
                onChange={(e) => setForm((prev) => ({ ...prev, orderNumber: e.target.value }))}
              />
            </label>

            <label>
              Kho
              <select
                value={form.warehouseId}
                onChange={(e) => setForm((prev) => ({ ...prev, warehouseId: Number(e.target.value) }))}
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
              Ngày giao dự kiến
              <input
                type="date"
                value={form.requiredShipDate}
                onChange={(e) => setForm((prev) => ({ ...prev, requiredShipDate: e.target.value }))}
              />
            </label>
          </div>

          <h4>Dòng hàng</h4>

          {form.lines.map((line, idx) => (
            <div key={idx} className="form-grid">
              <select
                value={line.productId}
                onChange={(e) => updateLine(idx, 'productId', Number(e.target.value))}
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
                min={1}
                placeholder="Số lượng yêu cầu"
                value={line.requestedQty}
                onChange={(e) => updateLine(idx, 'requestedQty', Number(e.target.value))}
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
              <h3>Chi tiết phiếu xuất</h3>
              <p><b>ID:</b> {selected.id}</p>
              <p><b>Mã:</b> {selected.orderNumber}</p>
              <p><b>Kho:</b> {warehouseMap.get(selected.warehouseId)?.code} - {warehouseMap.get(selected.warehouseId)?.name}</p>
              <p><b>Trạng thái:</b> {selected.status} - {formatStatus('outbound', selected.status)}</p>
              <p><b>Ngày tạo:</b> {formatDate(selected.createdAt)}</p>
              <p><b>Ngày giao dự kiến:</b> {formatDate(selected.requiredShipDate)}</p>

              <h4>Dòng hàng</h4>
              {selected.lines.map((l) => (
                <div key={l.id}>
                  SP: {productMap.get(l.productId)?.skuCode} - {productMap.get(l.productId)?.name}
                  {' | '}
                  Yêu cầu: {l.requestedQty}
                  {' | '}
                  Đã cấp phát: {l.allocatedQty}
                  {' | '}
                  Đã lấy: {l.pickedQty}
                  {' | '}
                  Đã xuất: {l.shippedQty}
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
                  <td colSpan={6} className="empty">Chưa có dữ liệu</td>
                </tr>
              ) : (
                sorted.map((o) => (
                  <tr key={o.id}>
                    <td>{o.id}</td>
                    <td>{o.orderNumber}</td>
                    <td>{warehouseMap.get(o.warehouseId)?.code} - {warehouseMap.get(o.warehouseId)?.name}</td>
                    <td>{o.status} - {formatStatus('outbound', o.status)}</td>
                    <td>{formatDate(o.createdAt)}</td>
                    <td>
                      <div className="action-group">
                        <button className="ghost-btn" onClick={() => void handleView(o.id)} disabled={loading}>
                          Xem
                        </button>

                        {o.status === 1 && canManage && (
                          <button className="ghost-btn" onClick={() => void handleConfirm(o.id)} disabled={loading}>
                            Xác nhận
                          </button>
                        )}

                        {o.status === 2 && canManage && (
                          <button className="ghost-btn" onClick={() => void handleAllocate(o.id)} disabled={loading}>
                            Cấp phát
                          </button>
                        )}

                        {o.status === 5 && canApprove && (
                          <button className="ghost-btn" onClick={() => void handleShip(o.id)} disabled={loading}>
                            Xuất hàng
                          </button>
                        )}

                        {o.status === 9 && canApprove && (
                          <button className="ghost-btn" onClick={() => void handleComplete(o.id)} disabled={loading}>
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

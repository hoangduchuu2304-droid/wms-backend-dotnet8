import { useMemo, useState } from 'react';
import { CrudSection } from '../common/CrudSection';
import { formatStatus } from '../../lib/format';
import type { InboundOrder, Warehouse, Product } from '../../types';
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
  canManage: boolean;
  canApprove: boolean;
  onReload: () => Promise<void>;
};

type LineForm = {
  productId: number;
  orderedQty: number;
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
  lines: [{ productId: 0, orderedQty: 0 }],
};

export function InboundManagement({
  inboundOrders,
  warehouses,
  products,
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

  const formatDate = (value?: string | null) => value?.slice(0, 10) ?? '-';

  const sorted = useMemo(
    () => [...inboundOrders].sort((a, b) => b.id - a.id),
    [inboundOrders]
  );

  const extractError = (err: unknown) => {
    if (
      typeof err === 'object' &&
      err !== null &&
      'response' in err
    ) {
      const res = (err as any).response;
      return res?.data?.detail || res?.data?.title || 'Lỗi';
    }
    return 'Lỗi';
  };

  const handleCreate = async () => {
    try {
      setLoading(true);
      setError('');

      await createInboundRequest({
        orderNumber: form.orderNumber,
        warehouseId: form.warehouseId,
        expectedDate: form.expectedDate || null,
        lines: form.lines,
      });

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
      const data = await getInboundByIdRequest(id);
      setSelected(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (id: number) => {
    await confirmInboundRequest(id);
    await onReload();
  };

  const handleReceive = async (id: number) => {
    await receiveInboundRequest(id);
    await onReload();
  };

  const handleComplete = async (id: number) => {
    await completeInboundRequest(id);
    await onReload();
  };

  const updateLine = (index: number, field: keyof LineForm, value: any) => {
    const newLines = [...form.lines];
    newLines[index] = { ...newLines[index], [field]: value };
    setForm({ ...form, lines: newLines });
  };

  return (
    <CrudSection
      title="Nhập kho"
      actionLabel="Tạo phiếu nhập"
      onSubmit={() => void handleCreate()}
      canCreate={canManage}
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
                  setForm({ ...form, orderNumber: e.target.value })
                }
              />
            </label>

            <label>
              Kho
              <select
                value={form.warehouseId}
                onChange={(e) =>
                  setForm({ ...form, warehouseId: Number(e.target.value) })
                }
              >
                <option value={0}>Chọn kho</option>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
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
                  setForm({ ...form, expectedDate: e.target.value })
                }
              />
            </label>
          </div>

          <h4>Danh sách sản phẩm</h4>

          {form.lines.map((line, idx) => (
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
                    {p.name}
                  </option>
                ))}
              </select>

              <input
                type="number"
                placeholder="Số lượng"
                value={line.orderedQty}
                onChange={(e) =>
                  updateLine(idx, 'orderedQty', Number(e.target.value))
                }
              />
            </div>
          ))}

          <button
            type="button"
            className="ghost-btn"
            onClick={() =>
              setForm({
                ...form,
                lines: [...form.lines, { productId: 0, orderedQty: 0 }],
              })
            }
          >
            + Thêm dòng
          </button>

          {selected && (
            <div className="panel">
              <h3>Chi tiết phiếu</h3>
              <p><b>ID:</b> {selected.id}</p>
              <p><b>Mã:</b> {selected.orderNumber}</p>
              <p><b>Kho:</b> {warehouseMap.get(selected.warehouseId)?.code} - {warehouseMap.get(selected.warehouseId)?.name}</p>
              <p><b>Trạng thái:</b> {formatStatus('inbound', selected.status)}</p>
              <p><b>Ngày tạo:</b> {formatDate(selected.createdAt)}</p>
              <p><b>Ngày dự kiến:</b> {formatDate(selected.expectedDate)}</p>

              <h4>Dòng hàng</h4>
              {selected.lines.map((l) => (
                <div key={l.id}>
                  SP: {productMap.get(l.productId)?.skuCode} - {productMap.get(l.productId)?.name} | SL đặt: {l.orderedQty} | Đã nhận: {l.receivedQty}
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
                    <td>{formatStatus('inbound', o.status)}</td>
                    <td>{formatDate(o.createdAt)}</td>
                    <td>
                      <div className="action-group">
                        <button
                          className="ghost-btn"
                          onClick={() => handleView(o.id)}
                        >
                          Xem
                        </button>

                        {o.status === 0 && canApprove && (
                          <button
                            className="ghost-btn"
                            onClick={() => handleConfirm(o.id)}
                          >
                            Xác nhận
                          </button>
                        )}

                        {o.status === 1 && canApprove && (
                          <button
                            className="ghost-btn"
                            onClick={() => handleReceive(o.id)}
                          >
                            Nhận hàng
                          </button>
                        )}

                        {o.status === 2 && canApprove && (
                          <button
                            className="ghost-btn"
                            onClick={() => handleComplete(o.id)}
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
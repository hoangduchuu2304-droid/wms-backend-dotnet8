import { useMemo, useState } from 'react';
import { CrudSection } from '../common/CrudSection';
import { formatStatus } from '../../lib/format';
import type { Product, TransferOrder, Warehouse } from '../../types';
import {
  completeTransferRequest,
  confirmTransferRequest,
  createTransferRequest,
  getTransferByIdRequest,
  shipTransferRequest,
} from '../../services/transferService';

type Props = {
  transferOrders: TransferOrder[];
  warehouses: Warehouse[];
  products: Product[];
  canManage: boolean;
  canApprove: boolean;
  onReload: () => Promise<void>;
};

type LineForm = {
  productId: number;
  quantity: number;
};

type Form = {
  orderNumber: string;
  fromWarehouseId: number;
  toWarehouseId: number;
  lines: LineForm[];
};

const emptyForm: Form = {
  orderNumber: '',
  fromWarehouseId: 0,
  toWarehouseId: 0,
  lines: [{ productId: 0, quantity: 0 }],
};

export function TransferManagement({
  transferOrders,
  warehouses,
  products,
  canManage,
  canApprove,
  onReload,
}: Props) {
  const [form, setForm] = useState<Form>(emptyForm);
  const [selected, setSelected] = useState<TransferOrder | null>(null);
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
    () => [...transferOrders].sort((a, b) => b.id - a.id),
    [transferOrders],
  );

  const extractError = (err: unknown) => {
    if (typeof err === 'object' && err !== null && 'response' in err) {
      const res = (err as any).response;
      return res?.data?.detail || res?.data?.title || 'Lỗi';
    }
    return 'Lỗi';
  };

  const handleCreate = async () => {
    try {
      setLoading(true);
      setError('');

      await createTransferRequest({
        orderNumber: form.orderNumber,
        fromWarehouseId: form.fromWarehouseId,
        toWarehouseId: form.toWarehouseId,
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
      const data = await getTransferByIdRequest(id);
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
      await confirmTransferRequest(id);
      await onReload();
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
      await shipTransferRequest(id);
      await onReload();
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
      await completeTransferRequest(id);
      await onReload();
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const updateLine = (index: number, field: keyof LineForm, value: number) => {
    const newLines = [...form.lines];
    newLines[index] = { ...newLines[index], [field]: value };
    setForm({ ...form, lines: newLines });
  };

  return (
    <CrudSection
      title="Chuyển kho"
      actionLabel="Tạo phiếu chuyển"
      onSubmit={() => void handleCreate()}
      canCreate={canManage}
      readOnlyMessage="Chỉ Supervisor/Admin mới được tạo phiếu chuyển."
      form={
        <div className="stack gap-md">
          {error && <div className="alert error">{error}</div>}

          <div className="form-grid">
            <label>
              Mã phiếu
              <input
                value={form.orderNumber}
                onChange={(e) => setForm({ ...form, orderNumber: e.target.value })}
              />
            </label>

            <label>
              Từ kho
              <select
                value={form.fromWarehouseId}
                onChange={(e) => setForm({ ...form, fromWarehouseId: Number(e.target.value) })}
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
              Đến kho
              <select
                value={form.toWarehouseId}
                onChange={(e) => setForm({ ...form, toWarehouseId: Number(e.target.value) })}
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
                placeholder="Số lượng"
                value={line.quantity}
                onChange={(e) => updateLine(idx, 'quantity', Number(e.target.value))}
              />
            </div>
          ))}

          <button
            type="button"
            className="ghost-btn"
            onClick={() =>
              setForm({
                ...form,
                lines: [...form.lines, { productId: 0, quantity: 0 }],
              })
            }
          >
            + Thêm dòng
          </button>

          {selected && (
            <div className="panel">
              <h3>Chi tiết phiếu chuyển</h3>
              <p><b>ID:</b> {selected.id}</p>
              <p><b>Mã:</b> {selected.orderNumber}</p>
              <p><b>Từ kho:</b> {warehouseMap.get(selected.fromWarehouseId)?.code} - {warehouseMap.get(selected.fromWarehouseId)?.name}</p>
              <p><b>Đến kho:</b> {warehouseMap.get(selected.toWarehouseId)?.code} - {warehouseMap.get(selected.toWarehouseId)?.name}</p>
              <p><b>Trạng thái:</b> {formatStatus('transfer', selected.status)}</p>
              <p><b>Ngày tạo:</b> {formatDate(selected.createdAt)}</p>

              <h4>Dòng hàng</h4>
              {selected.lines.map((l) => (
                <div key={l.id}>
                  SP: {productMap.get(l.productId)?.skuCode} - {productMap.get(l.productId)?.name}
                  {' | '}
                  Số lượng: {l.quantity}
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
                <th>Từ kho</th>
                <th>Đến kho</th>
                <th>Trạng thái</th>
                <th>Ngày tạo</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty">Chưa có dữ liệu</td>
                </tr>
              ) : (
                sorted.map((o) => (
                  <tr key={o.id}>
                    <td>{o.id}</td>
                    <td>{o.orderNumber}</td>
                    <td>{warehouseMap.get(o.fromWarehouseId)?.code} - {warehouseMap.get(o.fromWarehouseId)?.name}</td>
                    <td>{warehouseMap.get(o.toWarehouseId)?.code} - {warehouseMap.get(o.toWarehouseId)?.name}</td>
                    <td>{formatStatus('transfer', o.status)}</td>
                    <td>{formatDate(o.createdAt)}</td>
                    <td>
                      <div className="action-group">
                        <button className="ghost-btn" onClick={() => void handleView(o.id)}>
                          Xem
                        </button>

                        {o.status === 0 && canApprove && (
                          <button className="ghost-btn" onClick={() => void handleConfirm(o.id)}>
                            Xác nhận
                          </button>
                        )}

                        {o.status === 1 && canApprove && (
                          <button className="ghost-btn" onClick={() => void handleShip(o.id)}>
                            Xuất chuyển
                          </button>
                        )}

                        {o.status === 2 && canApprove && (
                          <button className="ghost-btn" onClick={() => void handleComplete(o.id)}>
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
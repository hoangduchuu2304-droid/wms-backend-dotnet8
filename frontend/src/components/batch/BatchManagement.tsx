import { useMemo, useState } from 'react';
import { CrudSection } from '../common/CrudSection';
import type { Batch, Product } from '../../types';
import {
  createBatchRequest,
  getBatchByIdRequest,
  updateBatchRequest,
} from '../../services/batchService';

type Props = {
  batches: Batch[];
  products: Product[];
  canManage: boolean;
  onReload: () => Promise<void>;
};

type BatchForm = {
  productId: number;
  batchNumber: string;
  manufactureDate: string;
  expiryDate: string;
};

const emptyForm: BatchForm = {
  productId: 0,
  batchNumber: '',
  manufactureDate: '',
  expiryDate: '',
};

export function BatchManagement({
  batches,
  products,
  canManage,
  onReload,
}: Props) {
  const [form, setForm] = useState<BatchForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products],
  );

  const sorted = useMemo(
    () =>
      [...batches].sort(
        (a, b) =>
          a.productId - b.productId ||
          a.batchNumber.localeCompare(b.batchNumber),
      ),
    [batches],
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
      return res?.data?.detail || res?.data?.title || 'Lỗi';
    }
    return 'Lỗi';
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError('');

      const payload = {
        productId: form.productId,
        batchNumber: form.batchNumber,
        manufactureDate: form.manufactureDate || null,
        expiryDate: form.expiryDate || null,
      };

      if (editingId) {
        await updateBatchRequest(editingId, payload);
      } else {
        await createBatchRequest(payload);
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
      const data = await getBatchByIdRequest(id);
      setSelectedBatch(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (b: Batch) => {
    setSelectedBatch(b);
    setEditingId(b.id);
    setForm({
      productId: b.productId,
      batchNumber: b.batchNumber,
      manufactureDate: b.manufactureDate?.slice(0, 10) ?? '',
      expiryDate: b.expiryDate?.slice(0, 10) ?? '',
    });
  };

  return (
    <CrudSection
      title="Lô hàng"
      actionLabel={editingId ? 'Cập nhật lô' : 'Tạo lô'}
      onSubmit={() => void handleSubmit()}
      canCreate={canManage}
      readOnlyMessage="Chỉ Supervisor/Admin mới được thao tác."
      form={
        <div className="stack gap-md">
          {error && <div className="alert error">{error}</div>}

          <div className="form-grid">
            <label>
              Sản phẩm
              <select
                value={form.productId}
                onChange={(e) =>
                  setForm((p) => ({ ...p, productId: Number(e.target.value) }))
                }
              >
                <option value={0}>Chọn sản phẩm</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.skuCode} - {p.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Batch Number
              <input
                value={form.batchNumber}
                onChange={(e) =>
                  setForm((p) => ({ ...p, batchNumber: e.target.value }))
                }
              />
            </label>

            <label>
              Ngày sản xuất
              <input
                type="date"
                value={form.manufactureDate}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    manufactureDate: e.target.value,
                  }))
                }
              />
            </label>

            <label>
              Ngày hết hạn
              <input
                type="date"
                value={form.expiryDate}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    expiryDate: e.target.value,
                  }))
                }
              />
            </label>
          </div>

          {editingId && (
            <div className="action-group">
              <span>Đang sửa ID #{editingId}</span>
              <button className="ghost-btn" onClick={resetForm}>
                Hủy
              </button>
            </div>
          )}

          {selectedBatch && (
            <div className="panel">
              <h3>Chi tiết lô</h3>
              <p><b>ID:</b> {selectedBatch.id}</p>
              <p><b>Sản phẩm:</b> {productMap.get(selectedBatch.productId)?.name}</p>
              <p><b>Batch:</b> {selectedBatch.batchNumber}</p>
              <p><b>NSX:</b> {selectedBatch.manufactureDate?.slice(0, 10) || '-'}</p>
              <p><b>HSD:</b> {selectedBatch.expiryDate?.slice(0, 10) || '-'}</p>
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
                <th>Batch</th>
                <th>NSX</th>
                <th>HSD</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={6}>Không có dữ liệu</td>
                </tr>
              ) : (
                sorted.map((b) => (
                  <tr key={b.id}>
                    <td>{b.id}</td>
                    <td>{productMap.get(b.productId)?.name}</td>
                    <td>{b.batchNumber}</td>
                    <td>{b.manufactureDate?.slice(0, 10) || '-'}</td>
                    <td>{b.expiryDate?.slice(0, 10) || '-'}</td>
                    <td>
                      <div className="action-group">
                        <button
                          className="ghost-btn"
                          onClick={() => void handleView(b.id)}
                        >
                          Xem
                        </button>

                        {canManage && (
                          <button
                            className="ghost-btn"
                            onClick={() => handleEdit(b)}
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
import type { AdjustmentDocument } from '../../types';
import { formatStatus } from '../../lib/format';
import { StatusBadge } from '../common/StatusBadge';

type AdjustmentTableProps = {
  rows: AdjustmentDocument[];
  onAction: (url: string) => Promise<void>;
};

export function AdjustmentTable({ rows, onAction }: AdjustmentTableProps) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Số chứng từ</th>
            <th>Kho</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={5} className="empty">Chưa có dữ liệu.</td></tr>
          ) : rows.map((row) => (
            <tr key={row.id}>
              <td>{row.id}</td>
              <td>{row.documentNumber}</td>
              <td>{row.warehouseId}</td>
              <td><StatusBadge value={formatStatus('adjustment', row.status)} /></td>
              <td>
                <div className="action-group">
                  <button className="ghost-btn" onClick={() => onAction(`/AdjustmentDocuments/${row.id}/approve`)}>Duyệt</button>
                  <button className="ghost-btn" onClick={() => onAction(`/AdjustmentDocuments/${row.id}/complete`)}>Hoàn thành</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

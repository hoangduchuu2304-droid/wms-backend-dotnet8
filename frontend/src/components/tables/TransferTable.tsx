import type { TransferOrder } from '../../types';
import { formatStatus } from '../../lib/format';
import { StatusBadge } from '../common/StatusBadge';

type TransferTableProps = {
  rows: TransferOrder[];
  onAction: (url: string) => Promise<void>;
};

export function TransferTable({ rows, onAction }: TransferTableProps) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Số phiếu</th>
            <th>Từ kho</th>
            <th>Đến kho</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={6} className="empty">Chưa có dữ liệu.</td></tr>
          ) : rows.map((row) => (
            <tr key={row.id}>
              <td>{row.id}</td>
              <td>{row.orderNumber}</td>
              <td>{row.fromWarehouseId}</td>
              <td>{row.toWarehouseId}</td>
              <td><StatusBadge value={formatStatus('transfer', row.status)} /></td>
              <td>
                <div className="action-group">
                  <button className="ghost-btn" onClick={() => onAction(`/TransferOrders/${row.id}/confirm`)}>Xác nhận</button>
                  <button className="ghost-btn" onClick={() => onAction(`/TransferOrders/${row.id}/ship`)}>Xuất chuyển</button>
                  <button className="ghost-btn" onClick={() => onAction(`/TransferOrders/${row.id}/complete`)}>Hoàn thành</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

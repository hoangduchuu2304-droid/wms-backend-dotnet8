import type { LookupMaps, TransferOrder } from '../../types';
import { canApproveOperationalSteps } from '../../config/constants';
import { formatStatus } from '../../lib/format';
import { StatusBadge } from '../common/StatusBadge';

type TransferTableProps = {
  rows: TransferOrder[];
  onAction: (url: string) => Promise<void>;
  lookupMaps: LookupMaps;
  role: string;
};

export function TransferTable({ rows, onAction, lookupMaps, role }: TransferTableProps) {
  const getWarehouseLabel = (warehouseId: number) => {
    const warehouse = lookupMaps.warehouseMap.get(warehouseId);
    return warehouse ? `${warehouse.code} - ${warehouse.name}` : `#${warehouseId}`;
  };

  const canApprove = canApproveOperationalSteps(role);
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
              <td>{getWarehouseLabel(row.fromWarehouseId)}</td>
              <td>{getWarehouseLabel(row.toWarehouseId)}</td>
              <td><StatusBadge value={formatStatus('transfer', row.status)} /></td>
              <td>
                <div className="action-group">
                  {canApprove ? (
                    <>
                      <button className="ghost-btn" onClick={() => onAction(`/TransferOrders/${row.id}/confirm`)}>Xác nhận</button>
                      <button className="ghost-btn" onClick={() => onAction(`/TransferOrders/${row.id}/ship`)}>Xuất chuyển</button>
                      <button className="ghost-btn" onClick={() => onAction(`/TransferOrders/${row.id}/complete`)}>Hoàn thành</button>
                    </>
                  ) : (
                    <span className="hint">Chỉ giám sát trở lên mới xử lý chuyển kho.</span>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

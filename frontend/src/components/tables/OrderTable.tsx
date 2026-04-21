import type { InboundOrder, OutboundOrder } from '../../types';
import { formatStatus } from '../../lib/format';
import { StatusBadge } from '../common/StatusBadge';

type OrderTableProps = {
  type: 'inbound' | 'outbound';
  rows: InboundOrder[] | OutboundOrder[];
  onAction: (url: string) => Promise<void>;
};

export function OrderTable({ type, rows, onAction }: OrderTableProps) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Số phiếu</th>
            <th>Kho</th>
            <th>Trạng thái</th>
            <th>Số dòng</th>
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
              <td>{row.warehouseId}</td>
              <td><StatusBadge value={formatStatus(type, row.status)} /></td>
              <td>{row.lines.length}</td>
              <td>
                <div className="action-group">
                  {type === 'inbound' ? (
                    <>
                      <button className="ghost-btn" onClick={() => onAction(`/InboundOrders/${row.id}/confirm`)}>Xác nhận</button>
                      <button className="ghost-btn" onClick={() => onAction(`/InboundOrders/${row.id}/receive`)}>Nhận hàng</button>
                      <button className="ghost-btn" onClick={() => onAction(`/InboundOrders/${row.id}/complete`)}>Hoàn thành</button>
                    </>
                  ) : (
                    <>
                      <button className="ghost-btn" onClick={() => onAction(`/OutboundOrders/${row.id}/confirm`)}>Xác nhận</button>
                      <button className="ghost-btn" onClick={() => onAction(`/OutboundOrders/${row.id}/allocate`)}>Cấp phát</button>
                      <button className="ghost-btn" onClick={() => onAction(`/OutboundOrders/${row.id}/ship`)}>Xuất hàng</button>
                      <button className="ghost-btn" onClick={() => onAction(`/OutboundOrders/${row.id}/complete`)}>Hoàn thành</button>
                    </>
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

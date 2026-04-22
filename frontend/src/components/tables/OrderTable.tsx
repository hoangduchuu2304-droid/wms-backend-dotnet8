import type { InboundOrder, LookupMaps, OutboundOrder } from '../../types';
import { canApproveOperationalSteps } from '../../config/constants';
import { formatStatus } from '../../lib/format';
import { StatusBadge } from '../common/StatusBadge';

type OrderTableProps = {
  type: 'inbound' | 'outbound';
  rows: InboundOrder[] | OutboundOrder[];
  onAction: (url: string) => Promise<void>;
  lookupMaps: LookupMaps;
  role: string;
};

export function OrderTable({ type, rows, onAction, lookupMaps, role }: OrderTableProps) {
  const getWarehouseLabel = (warehouseId: number) => {
    const warehouse = lookupMaps.warehouseMap.get(warehouseId);
    return warehouse ? `${warehouse.code} - ${warehouse.name}` : `#${warehouseId}`;
  };

  const getProductLabel = (productId: number) => {
    const product = lookupMaps.productMap.get(productId);
    return product ? `${product.skuCode} - ${product.name}` : `#${productId}`;
  };

  const canApprove = canApproveOperationalSteps(role);
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Số phiếu</th>
            <th>Kho</th>
            <th>Sản phẩm</th>
            <th>Trạng thái</th>
            <th>Số dòng</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={7} className="empty">Chưa có dữ liệu.</td></tr>
          ) : rows.map((row) => (
            <tr key={row.id}>
              <td>{row.id}</td>
              <td>{row.orderNumber}</td>
              <td>{getWarehouseLabel(row.warehouseId)}</td>
              <td>{row.lines.map((line) => getProductLabel(line.productId)).join(', ')}</td>
              <td><StatusBadge value={formatStatus(type, row.status)} /></td>
              <td>{row.lines.length}</td>
              <td>
                <div className="action-group">
                  {type === 'inbound' ? (
                    canApprove ? (
                      <>
                        <button className="ghost-btn" onClick={() => onAction(`/InboundOrders/${row.id}/confirm`)}>Xác nhận</button>
                        <button className="ghost-btn" onClick={() => onAction(`/InboundOrders/${row.id}/receive`)}>Nhận hàng</button>
                        <button className="ghost-btn" onClick={() => onAction(`/InboundOrders/${row.id}/complete`)}>Hoàn thành</button>
                      </>
                    ) : (
                      <span className="hint">Chỉ giám sát trở lên mới xử lý bước nhận hàng.</span>
                    )
                  ) : (
                    <>
                      <button className="ghost-btn" onClick={() => onAction(`/OutboundOrders/${row.id}/confirm`)}>Xác nhận</button>
                      <button className="ghost-btn" onClick={() => onAction(`/OutboundOrders/${row.id}/allocate`)}>Cấp phát</button>
                      {canApprove && <button className="ghost-btn" onClick={() => onAction(`/OutboundOrders/${row.id}/ship`)}>Xuất hàng</button>}
                      {canApprove && <button className="ghost-btn" onClick={() => onAction(`/OutboundOrders/${row.id}/complete`)}>Hoàn thành</button>}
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

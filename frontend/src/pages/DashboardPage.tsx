import type { DashboardData } from '../types';

type DashboardPageProps = {
  data: DashboardData;
};

export function DashboardPage({ data }: DashboardPageProps) {
  const kpi = data.kpi ?? {
    totalOnHand: 0,
    totalReserved: 0,
    expiringBatchCount: 0,
    agingInventoryCount: 0,
    orderCompletionRate: 0,
    averageLeadTimeHours: 0,
  };

  const summaryCards = [
    { label: 'Sản phẩm', value: data.products.length },
    { label: 'Kho hàng', value: data.warehouses.length },
    { label: 'Vị trí lưu trữ', value: data.locations.length },
    { label: 'Tổng tồn hiện có', value: kpi.totalOnHand },
  ];

  return (
    <section className="stack gap-lg">
      <div className="card-grid">
        {summaryCards.map((card) => (
          <div className="stat-card" key={card.label}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </div>
        ))}
      </div>
      <div className="card-grid dashboard-two">
        <div className="panel">
          <h2>KPI tồn kho</h2>
          <div className="kpi-list">
            <div><span>Tổng tồn hiện có</span><strong>{kpi.totalOnHand}</strong></div>
            <div><span>Tổng tồn giữ chỗ</span><strong>{kpi.totalReserved}</strong></div>
            <div><span>Số lô sắp hết hạn</span><strong>{kpi.expiringBatchCount}</strong></div>
            <div><span>Tỷ lệ hoàn thành đơn</span><strong>{kpi.orderCompletionRate}%</strong></div>
          </div>
        </div>
        <div className="panel">
          <ol className="ordered-list">
            <li>Tạo dữ liệu danh mục: sản phẩm, kho, vị trí, lô.</li>
            <li>Tạo phiếu nhập và hoàn thành để tăng tồn kho.</li>
            <li>Tạo phiếu xuất 1 dòng để cấp phát và xuất hàng.</li>
            <li>Tạo phiếu chuyển kho và điều chỉnh </li>
          </ol>
        </div>
      </div>
    </section>
  );
}

type TopbarProps = {
  onRefresh: () => void;
  onExportExcel?: () => void;
  loading: boolean;
};

export function Topbar({ onRefresh, onExportExcel, loading }: TopbarProps) {
  return (
    <header className="topbar">
      <div>
        <h1>Hệ thống quản lý kho</h1>
      </div>
      <div className="topbar-actions">
        {onExportExcel && (
          <button className="secondary-btn" onClick={onExportExcel} disabled={loading}>
            Export Excel
          </button>
        )}
        <button className="secondary-btn" onClick={onRefresh} disabled={loading}>Làm mới dữ liệu</button>
      </div>
    </header>
  );
}

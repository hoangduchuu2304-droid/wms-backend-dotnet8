type TopbarProps = {
  onRefresh: () => void;
  loading: boolean;
};

export function Topbar({ onRefresh, loading }: TopbarProps) {
  return (
    <header className="topbar">
      <div>
        <h1>Hệ thống quản lý kho</h1>
      </div>
      <button className="secondary-btn" onClick={onRefresh} disabled={loading}>Làm mới dữ liệu</button>
    </header>
  );
}

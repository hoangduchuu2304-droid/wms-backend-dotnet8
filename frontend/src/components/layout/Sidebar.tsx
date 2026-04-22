import { LogOut } from 'lucide-react';
import { canManageMasterData, canManageUsers, navItems, roleMap, type ViewKey } from '../../config/constants';

type SidebarProps = {
  activeView: ViewKey;
  role: string;
  onNavigate: (view: ViewKey) => void;
  onLogout: () => void;
};

export function Sidebar({ activeView, role, onNavigate, onLogout }: SidebarProps) {
  const visibleNavItems = navItems.filter((item) => {
    if (['products', 'warehouses', 'locations', 'batches'].includes(item.key)) {
      return canManageMasterData(role);
    }

    if (item.key === 'users') {
      return canManageUsers(role);
    }

    return true;
  });

  return (
    <aside className="sidebar">
      <div>
        <div className="brand">Huu WMS</div>
        <div className="role-chip">Vai trò: {roleMap[role] ?? role}</div>
      </div>
      <nav className="nav-list">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.key} className={`nav-item ${activeView === item.key ? 'active' : ''}`} onClick={() => onNavigate(item.key)}>
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
      <button className="secondary-btn" onClick={onLogout}><LogOut size={16} /> Đăng xuất</button>
    </aside>
  );
}

import {
  ArrowRightLeft,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  Package,
  ShieldCheck,
  Truck,
  UserCog,
  Warehouse,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type ViewKey =
  | 'dashboard'
  | 'products'
  | 'warehouses'
  | 'locations'
  | 'batches'
  | 'inventory'
  | 'inbound'
  | 'outbound'
  | 'transfer'
  | 'adjustment'
  | 'users';

export const navItems: Array<{ key: ViewKey; label: string; icon: LucideIcon }> = [
  { key: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { key: 'products', label: 'Sản phẩm', icon: Package },
  { key: 'warehouses', label: 'Kho hàng', icon: Warehouse },
  { key: 'locations', label: 'Vị trí', icon: Boxes },
  { key: 'batches', label: 'Lô hàng', icon: ClipboardList },
  { key: 'inventory', label: 'Tồn kho', icon: ShieldCheck },
  { key: 'inbound', label: 'Nhập kho', icon: Truck },
  { key: 'outbound', label: 'Xuất kho', icon: Package },
  { key: 'transfer', label: 'Chuyển kho', icon: ArrowRightLeft },
  { key: 'adjustment', label: 'Điều chỉnh', icon: ClipboardList },
  { key: 'users', label: 'Người dùng', icon: UserCog },
];

export const canManageMasterData = (role: string) =>
  role === 'Supervisor' || role === 'Admin';

export const canApproveOperationalSteps = (role: string) =>
  role === 'Supervisor' || role === 'Admin';

export const canViewKpi = (role: string) =>
  role === 'Supervisor' || role === 'Admin';

export const canManageUsers = (role: string) => role === 'Admin';

export const roleMap: Record<string, string> = {
  Admin: 'Quản trị viên',
  Supervisor: 'Giám sát',
  Operator: 'Nhân viên vận hành',
};

export const inboundStatusMap: Record<number, string> = {
  0: 'Nháp',
  1: 'Đã xác nhận',
  2: 'Đang nhận',
  3: 'Nhận một phần',
  4: 'Đã đưa vào kho',
  5: 'Hoàn thành',
};

export const outboundStatusMap: Record<number, string> = {
  0: 'Nháp',
  1: 'Đã xác nhận',
  2: 'Đang cấp phát',
  3: 'Cấp phát một phần',
  4: 'Đã cấp phát',
  5: 'Xuất một phần',
  6: 'Đã xuất',
  7: 'Hoàn thành',
};

export const transferStatusMap: Record<number, string> = {
  0: 'Nháp',
  1: 'Đã xác nhận',
  2: 'Đang vận chuyển',
  3: 'Hoàn thành',
};

export const adjustmentStatusMap: Record<number, string> = {
  0: 'Nháp',
  1: 'Đã duyệt',
  2: 'Hoàn thành',
};
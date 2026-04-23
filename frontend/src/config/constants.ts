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
  1: 'Nháp',
  2: 'Đã xác nhận',
  3: 'Nhận một phần',
  4: 'Đang nhận',
  5: 'Đã đưa vào kho',
  6: 'Hoàn thành',
  7: 'Đã hủy',
};

export const outboundStatusMap: Record<number, string> = {
  1: 'Nháp',
  2: 'Đã xác nhận',
  3: 'Cấp phát một phần',
  4: 'Đang cấp phát',
  5: 'Đã cấp phát',
  6: 'Xuất một phần',
  7: 'Đang lấy hàng',
  8: 'Đã đóng gói',
  9: 'Đã xuất hàng',
  10: 'Hoàn thành',
  11: 'Đã hủy',
};

export const transferStatusMap: Record<number, string> = {
  1: 'Nháp',
  2: 'Đã xác nhận',
  3: 'Đang chuyển',
  4: 'Hoàn thành',
  5: 'Đã hủy',
};

export const adjustmentStatusMap: Record<number, string> = {
  1: 'Nháp',
  2: 'Đã duyệt',
  3: 'Hoàn thành',
  4: 'Đã hủy',
};
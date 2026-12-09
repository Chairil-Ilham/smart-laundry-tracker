export type StatusToken = 'NORMAL' | 'WARNING' | 'SUCCESS' | 'DANGER';

export type MachineStatus =
  | 'IDLE'
  | 'WASHING'
  | 'DRYING'
  | 'COMPLETED'
  | 'MAINTENANCE';

export type ServiceType = 'REGULAR' | 'EXPRESS';

export interface MachineItem {
  id: string;
  name: string;
  type?: 'WASHER' | 'DRYER';
  machineStatus: MachineStatus;
  status: StatusToken;
  label: string;
  currentOrderId?: string | null;
  customerName: string | null;
  weightKg: number | null;
}

export interface OrderItem {
  id: string;
  customerName: string;
  phone: string;
  serviceType: ServiceType;
  weightKg: number;
  totalPrice: number;
  machineId: string;
  machineName: string;
  orderStatus: 'IN_PROGRESS' | 'COMPLETED' | 'PICKED_UP';
  status: StatusToken;
  createdAt: string;
}

export interface DesktopDashboardData {
  summary: {
    totalOrders: number;
    activeMachines: number;
    completedOrders: number;
    maintenanceMachines: number;
  };
  machines: MachineItem[];
  orders: OrderItem[];
}

export interface MobileOperationsData {
  activeCount: number;
  machines: MachineItem[];
}

export interface CreateOrderPayload {
  customerName: string;
  phone: string;
  serviceType: ServiceType;
  weightKg: number;
  machineId: string;
}

export interface ApiErrorResponse {
  statusCode: number;
  timestamp: string;
  path: string;
  errorCode: string;
  message: string;
}
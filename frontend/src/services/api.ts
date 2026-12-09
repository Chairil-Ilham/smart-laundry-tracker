import type {
  ApiErrorResponse,
  CreateOrderPayload,
  DesktopDashboardData,
  MachineStatus,
  MobileOperationsData,
} from '../types/laundry';

const BASE_URL = 'http://localhost:3000/v1';

async function handleResponse<T>(response: Response): Promise<T> {
  const json = await response.json();
  if (!response.ok) {
    throw json as ApiErrorResponse;
  }
  return json.data as T;
}

export const laundryApi = {
  async getDesktopDashboard(): Promise<DesktopDashboardData> {
    const res = await fetch(`${BASE_URL}/desktop/dashboard`);
    return handleResponse<DesktopDashboardData>(res);
  },

  async getMobileOperations(): Promise<MobileOperationsData> {
    const res = await fetch(`${BASE_URL}/mobile/operations`);
    return handleResponse<MobileOperationsData>(res);
  },

  async createOrder(payload: CreateOrderPayload): Promise<void> {
    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    await handleResponse(res);
  },

  async updateMachineStatus(
    machineId: string,
    status: MachineStatus,
  ): Promise<void> {
    const res = await fetch(`${BASE_URL}/machines/${machineId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await handleResponse(res);
  },

  async completeOrder(orderId: string): Promise<void> {
    const res = await fetch(`${BASE_URL}/orders/${orderId}/complete`, {
      method: 'PATCH',
    });
    await handleResponse(res);
  },
};
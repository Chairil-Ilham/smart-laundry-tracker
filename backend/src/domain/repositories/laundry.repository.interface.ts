import { LaundryMachine } from '../entities/laundry-machine.entity';
import { LaundryOrder } from '../entities/laundry-order.entity';

export const LAUNDRY_REPOSITORY = 'LAUNDRY_REPOSITORY';

export interface ILaundryRepository {
  findAllMachines(): LaundryMachine[];
  findMachineById(id: string): LaundryMachine | undefined;
  saveMachine(machine: LaundryMachine): LaundryMachine;

  findAllOrders(): LaundryOrder[];
  findOrderById(id: string): LaundryOrder | undefined;
  saveOrder(order: LaundryOrder): LaundryOrder;
}
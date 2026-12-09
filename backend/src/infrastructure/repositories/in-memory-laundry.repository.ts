import { Injectable } from '@nestjs/common';
import { ILaundryRepository } from '../../domain/repositories/laundry.repository.interface';
import {
  LaundryMachine,
  MachineStatus,
} from '../../domain/entities/laundry-machine.entity';
import {
  LaundryOrder,
  OrderStatus,
  ServiceType,
} from '../../domain/entities/laundry-order.entity';

@Injectable()
export class InMemoryLaundryRepository implements ILaundryRepository {
  private machines: Map<string, LaundryMachine> = new Map();
  private orders: Map<string, LaundryOrder> = new Map();

  constructor() {
    this.seedInitialData();
  }

  private seedInitialData(): void {
    const m1 = new LaundryMachine(
      'MCH-01',
      'Washer 01',
      'WASHER',
      MachineStatus.WASHING,
      'ORD-101',
      'Rizky Pratama',
      4.5,
    );
    const m2 = new LaundryMachine(
      'MCH-02',
      'Dryer 01',
      'DRYER',
      MachineStatus.COMPLETED,
      'ORD-102',
      'Nadia Putri',
      3.0,
    );
    const m3 = new LaundryMachine(
      'MCH-03',
      'Washer 02',
      'WASHER',
      MachineStatus.IDLE,
    );
    const m4 = new LaundryMachine(
      'MCH-04',
      'Dryer 02',
      'DRYER',
      MachineStatus.MAINTENANCE,
    );

    [m1, m2, m3, m4].forEach((m) => this.machines.set(m.id, m));

    const o1 = new LaundryOrder(
      'ORD-101',
      'Rizky Pratama',
      '081234567890',
      ServiceType.EXPRESS,
      4.5,
      'MCH-01',
      'Washer 01',
      OrderStatus.IN_PROGRESS,
    );
    const o2 = new LaundryOrder(
      'ORD-102',
      'Nadia Putri',
      '089876543210',
      ServiceType.REGULAR,
      3.0,
      'MCH-02',
      'Dryer 01',
      OrderStatus.COMPLETED,
    );

    [o1, o2].forEach((o) => this.orders.set(o.id, o));
  }

  findAllMachines(): LaundryMachine[] {
    return Array.from(this.machines.values());
  }

  findMachineById(id: string): LaundryMachine | undefined {
    return this.machines.get(id);
  }

  saveMachine(machine: LaundryMachine): LaundryMachine {
    this.machines.set(machine.id, machine);
    return machine;
  }

  findAllOrders(): LaundryOrder[] {
    return Array.from(this.orders.values()).reverse();
  }

  findOrderById(id: string): LaundryOrder | undefined {
    return this.orders.get(id);
  }

  saveOrder(order: LaundryOrder): LaundryOrder {
    this.orders.set(order.id, order);
    return order;
  }
}
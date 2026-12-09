import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import type { ILaundryRepository } from '../../domain/repositories/laundry.repository.interface';
import { LAUNDRY_REPOSITORY } from '../../domain/repositories/laundry.repository.interface';
import { CreateOrderDto } from '../dto/create-order.dto';
import { UpdateMachineStatusDto } from '../dto/update-machine-status.dto';
import { DomainException } from '../../common/exceptions/domain.exception';
import {
  LaundryOrder,
  OrderStatus,
} from '../../domain/entities/laundry-order.entity';
import { MachineStatus } from '../../domain/entities/laundry-machine.entity';

@Injectable()
export class LaundryService {
  private orderCounter = 103;

  constructor(
    @Inject(LAUNDRY_REPOSITORY)
    private readonly repository: ILaundryRepository,
  ) {}

  // BFF 1: Payload Lengkap untuk Desktop
  getDesktopDashboard() {
    const machines = this.repository.findAllMachines();
    const orders = this.repository.findAllOrders();

    const activeMachines = machines.filter((m) =>
      [MachineStatus.WASHING, MachineStatus.DRYING].includes(m.status),
    ).length;
    const completedOrders = orders.filter(
      (o) => o.status !== OrderStatus.IN_PROGRESS,
    ).length;
    const maintenanceMachines = machines.filter(
      (m) => m.status === MachineStatus.MAINTENANCE,
    ).length;

    return {
      status: 'success',
      data: {
        summary: {
          totalOrders: orders.length,
          activeMachines,
          completedOrders,
          maintenanceMachines,
        },
        machines: machines.map((m) => ({
          id: m.id,
          name: m.name,
          type: m.type,
          machineStatus: m.status,
          status: m.getStatusToken(),
          label: m.getStatusLabel(),
          currentOrderId: m.currentOrderId,
          customerName: m.currentCustomerName,
          weightKg: m.currentWeightKg,
        })),
        orders: orders.map((o) => ({
          id: o.id,
          customerName: o.customerName,
          phone: o.phone,
          serviceType: o.serviceType,
          weightKg: o.weightKg,
          totalPrice: o.totalPrice,
          machineId: o.machineId,
          machineName: o.machineName,
          orderStatus: o.status,
          status: o.getStatusToken(),
          createdAt: o.createdAt,
        })),
      },
    };
  }

  // BFF 2: Payload Ringkas untuk Mobile Operator
  getMobileOperations() {
    const machines = this.repository.findAllMachines();
    const operationalMachines = machines.filter(
      (m) => m.status !== MachineStatus.IDLE,
    );

    return {
      status: 'success',
      data: {
        activeCount: operationalMachines.length,
        machines: operationalMachines.map((m) => ({
          id: m.id,
          name: m.name,
          machineStatus: m.status,
          status: m.getStatusToken(),
          label: m.getStatusLabel(),
          customerName: m.currentCustomerName ?? '-',
          weightKg: m.currentWeightKg ?? 0,
        })),
      },
    };
  }

  // Shared 1: Buat Order Baru + Validasi Mesin
  createOrder(dto: CreateOrderDto) {
    const machine = this.repository.findMachineById(dto.machineId);
    if (!machine) {
      throw new DomainException(
        'MACHINE_NOT_FOUND',
        `Unit mesin dengan ID ${dto.machineId} tidak ditemukan.`,
        HttpStatus.NOT_FOUND,
      );
    }

    const orderId = `ORD-${this.orderCounter++}`;
    const order = new LaundryOrder(
      orderId,
      dto.customerName,
      dto.phone,
      dto.serviceType,
      dto.weightKg,
      machine.id,
      machine.name,
    );

    // Domain rule: akan melempar MACHINE_UNAVAILABLE jika mesin tidak IDLE
    machine.assignOrder(order.id, order.customerName, order.weightKg);

    this.repository.saveOrder(order);
    this.repository.saveMachine(machine);

    return {
      status: 'success',
      message: `Pesanan ${order.id} berhasil dialokasikan ke ${machine.name}.`,
      data: {
        order,
        machine: {
          id: machine.id,
          name: machine.name,
          machineStatus: machine.status,
          status: machine.getStatusToken(),
          label: machine.getStatusLabel(),
        },
      },
    };
  }

  // Shared 2: Update Status Mesin & Sinkronisasi Order Terkait
  updateMachineStatus(machineId: string, dto: UpdateMachineStatusDto) {
    const machine = this.repository.findMachineById(machineId);
    if (!machine) {
      throw new DomainException(
        'MACHINE_NOT_FOUND',
        `Unit mesin dengan ID ${machineId} tidak ditemukan.`,
        HttpStatus.NOT_FOUND,
      );
    }

    const linkedOrderId = machine.currentOrderId;
    machine.updateStatus(dto.status);
    this.repository.saveMachine(machine);

    if (linkedOrderId) {
      const order = this.repository.findOrderById(linkedOrderId);
      if (order) {
        if (dto.status === MachineStatus.COMPLETED) {
          order.status = OrderStatus.COMPLETED;
        } else if (dto.status === MachineStatus.IDLE) {
          order.status = OrderStatus.PICKED_UP;
        }
        this.repository.saveOrder(order);
      }
    }

    return {
      status: 'success',
      message: `Status ${machine.name} diperbarui menjadi ${machine.status}.`,
      data: {
        id: machine.id,
        name: machine.name,
        machineStatus: machine.status,
        status: machine.getStatusToken(),
        label: machine.getStatusLabel(),
        customerName: machine.currentCustomerName,
      },
    };
  }
  
  // Shared 3: Selesaikan Pesanan Tertunda secara Langsung
  completeOrder(orderId: string) {
    const order = this.repository.findOrderById(orderId);
    if (!order) {
      throw new DomainException(
        'ORDER_NOT_FOUND',
        `Pesanan dengan ID ${orderId} tidak ditemukan.`,
        HttpStatus.NOT_FOUND,
      );
    }

    if (order.status !== OrderStatus.IN_PROGRESS) {
      throw new DomainException(
        'ORDER_ALREADY_COMPLETED',
        `Pesanan ${orderId} sudah berstatus selesai.`,
        HttpStatus.BAD_REQUEST,
      );
    }

    order.status = OrderStatus.COMPLETED;
    this.repository.saveOrder(order);

    // Sinkronkan jika mesin masih terikat dengan pesanan ini
    const linkedMachine = this.repository.findMachineById(order.machineId);
    if (linkedMachine && linkedMachine.currentOrderId === order.id) {
      linkedMachine.updateStatus(MachineStatus.COMPLETED);
      this.repository.saveMachine(linkedMachine);
    }

    return {
      status: 'success',
      message: `Pesanan ${order.id} telah ditandai selesai.`,
      data: {
        id: order.id,
        customerName: order.customerName,
        orderStatus: order.status,
        status: order.getStatusToken(),
      },
    };
  }
}
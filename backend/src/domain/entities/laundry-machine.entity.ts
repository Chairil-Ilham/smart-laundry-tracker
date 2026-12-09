import { HttpStatus } from '@nestjs/common';
import { DomainException } from '../../common/exceptions/domain.exception';

export enum MachineStatus {
  IDLE = 'IDLE',
  WASHING = 'WASHING',
  DRYING = 'DRYING',
  COMPLETED = 'COMPLETED',
  MAINTENANCE = 'MAINTENANCE',
}

export type StatusToken = 'NORMAL' | 'WARNING' | 'SUCCESS' | 'DANGER';

export class LaundryMachine {
  constructor(
    public readonly id: string,
    public name: string,
    public type: 'WASHER' | 'DRYER',
    public status: MachineStatus = MachineStatus.IDLE,
    public currentOrderId: string | null = null,
    public currentCustomerName: string | null = null,
    public currentWeightKg: number | null = null,
  ) {}

  public isAvailable(): boolean {
    return this.status === MachineStatus.IDLE;
  }

  public assignOrder(orderId: string, customerName: string, weightKg: number): void {
    if (!this.isAvailable()) {
      throw new DomainException(
        'MACHINE_UNAVAILABLE',
        `Mesin ${this.id} sedang digunakan atau dalam status perawatan.`,
        HttpStatus.BAD_REQUEST,
      );
    }
    this.status = MachineStatus.WASHING;
    this.currentOrderId = orderId;
    this.currentCustomerName = customerName;
    this.currentWeightKg = weightKg;
  }

  public updateStatus(newStatus: MachineStatus): void {
    if (
      this.status === MachineStatus.MAINTENANCE &&
      newStatus !== MachineStatus.IDLE
    ) {
      throw new DomainException(
        'INVALID_STATUS_TRANSITION',
        `Mesin ${this.id} sedang dalam perawatan. Ubah ke IDLE terlebih dahulu sebelum beroperasi.`,
        HttpStatus.BAD_REQUEST,
      );
    }

    this.status = newStatus;

    if (newStatus === MachineStatus.IDLE || newStatus === MachineStatus.MAINTENANCE) {
      this.currentOrderId = null;
      this.currentCustomerName = null;
      this.currentWeightKg = null;
    }
  }

  public getStatusToken(): StatusToken {
    switch (this.status) {
      case MachineStatus.IDLE:
        return 'NORMAL';
      case MachineStatus.WASHING:
      case MachineStatus.DRYING:
        return 'WARNING';
      case MachineStatus.COMPLETED:
        return 'SUCCESS';
      case MachineStatus.MAINTENANCE:
        return 'DANGER';
    }
  }

  public getStatusLabel(): string {
    switch (this.status) {
      case MachineStatus.IDLE:
        return 'Siap Pakai';
      case MachineStatus.WASHING:
        return 'Sedang Mencuci';
      case MachineStatus.DRYING:
        return 'Sedang Mengeringkan';
      case MachineStatus.COMPLETED:
        return 'Selesai';
      case MachineStatus.MAINTENANCE:
        return 'Perawatan / Rusak';
    }
  }
}
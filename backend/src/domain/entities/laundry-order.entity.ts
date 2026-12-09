import { HttpStatus } from '@nestjs/common';
import { DomainException } from '../../common/exceptions/domain.exception';
import { StatusToken } from './laundry-machine.entity';

export enum ServiceType {
  REGULAR = 'REGULAR',
  EXPRESS = 'EXPRESS',
}

export enum OrderStatus {
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  PICKED_UP = 'PICKED_UP',
}

export class LaundryOrder {
  public readonly totalPrice: number;

  constructor(
    public readonly id: string,
    public readonly customerName: string,
    public readonly phone: string,
    public readonly serviceType: ServiceType,
    public readonly weightKg: number,
    public readonly machineId: string,
    public readonly machineName: string,
    public status: OrderStatus = OrderStatus.IN_PROGRESS,
    public readonly createdAt: string = new Date().toISOString(),
  ) {
    if (weightKg <= 0) {
      throw new DomainException(
        'INVALID_WEIGHT',
        'Berat cucian harus lebih dari 0 kg.',
        HttpStatus.BAD_REQUEST,
      );
    }
    const ratePerKg = serviceType === ServiceType.EXPRESS ? 10000 : 6000;
    this.totalPrice = Math.round(weightKg * ratePerKg);
  }

  public getStatusToken(): StatusToken {
    return this.status === OrderStatus.IN_PROGRESS ? 'WARNING' : 'SUCCESS';
  }
}
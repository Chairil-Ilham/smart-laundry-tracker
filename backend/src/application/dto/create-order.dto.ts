import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  Matches,
} from 'class-validator';
import { ServiceType } from '../../domain/entities/laundry-order.entity';

export class CreateOrderDto {
  @ApiProperty({ example: 'Budi Santoso', description: 'Nama lengkap pelanggan' })
  @IsString()
  @IsNotEmpty({ message: 'Nama pelanggan tidak boleh kosong.' })
  customerName: string;

  @ApiProperty({ example: '081234567890', description: 'Nomor WhatsApp pelanggan' })
  @IsString()
  @Matches(/^[0-9]{10,15}$/, {
    message: 'Nomor telepon harus berupa 10-15 digit angka.',
  })
  phone: string;

  @ApiProperty({ enum: ServiceType, example: ServiceType.EXPRESS })
  @IsEnum(ServiceType, {
    message: 'Jenis layanan harus REGULAR atau EXPRESS.',
  })
  serviceType: ServiceType;

  @ApiProperty({ example: 4.5, description: 'Berat cucian dalam kilogram' })
  @IsNumber({}, { message: 'Berat cucian harus berupa angka.' })
  @IsPositive({ message: 'Berat cucian harus lebih dari 0 kg.' })
  weightKg: number;

  @ApiProperty({ example: 'MCH-03', description: 'ID unit mesin berstatus IDLE' })
  @IsString()
  @IsNotEmpty({ message: 'ID mesin wajib dipilih.' })
  machineId: string;
}
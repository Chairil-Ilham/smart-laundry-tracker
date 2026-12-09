import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { MachineStatus } from '../../domain/entities/laundry-machine.entity';

export class UpdateMachineStatusDto {
  @ApiProperty({
    enum: MachineStatus,
    example: MachineStatus.COMPLETED,
    description: 'Status baru unit mesin',
  })
  @IsEnum(MachineStatus, {
    message:
      'Status mesin harus salah satu dari: IDLE, WASHING, DRYING, COMPLETED, MAINTENANCE.',
  })
  status: MachineStatus;
}
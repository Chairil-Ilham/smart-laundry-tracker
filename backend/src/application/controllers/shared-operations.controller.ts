import { Body, Controller, Param, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { LaundryService } from '../services/laundry.service';
import { CreateOrderDto } from '../dto/create-order.dto';
import { UpdateMachineStatusDto } from '../dto/update-machine-status.dto';

@ApiTags('Shared Operations')
@Controller('v1')
export class SharedOperationsController {
  constructor(private readonly laundryService: LaundryService) {}

  @Post('orders')
  @ApiOperation({
    summary: 'Membuat transaksi pesanan baru dan mengalokasikannya ke mesin IDLE',
  })
  @ApiResponse({ status: 201, description: 'Pesanan berhasil dibuat.' })
  @ApiResponse({
    status: 400,
    description: 'Validasi gagal atau mesin sedang digunakan/perawatan.',
  })
  createOrder(@Body() dto: CreateOrderDto) {
    return this.laundryService.createOrder(dto);
  }

  @Patch('machines/:id/status')
  @ApiOperation({
    summary: 'Memperbarui status mesin (IDLE, WASHING, DRYING, COMPLETED, MAINTENANCE)',
  })
  updateMachineStatus(
    @Param('id') id: string,
    @Body() dto: UpdateMachineStatusDto,
  ) {
    return this.laundryService.updateMachineStatus(id, dto);
  }

  @Patch('orders/:id/complete')
  @ApiOperation({
    summary: 'Menyelesaikan pesanan yang berstatus IN_PROGRESS secara langsung',
  })
  completeOrder(@Param('id') id: string) {
    return this.laundryService.completeOrder(id);
  }
}
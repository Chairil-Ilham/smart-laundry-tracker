import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { LaundryService } from '../services/laundry.service';

@ApiTags('Desktop BFF')
@Controller('v1/desktop')
export class DesktopBffController {
  constructor(private readonly laundryService: LaundryService) {}

  @Get('dashboard')
  @ApiOperation({
    summary: 'Mengambil payload lengkap dashboard Desktop (metrik, mesin, semua order)',
  })
  getDashboard() {
    return this.laundryService.getDesktopDashboard();
  }
}
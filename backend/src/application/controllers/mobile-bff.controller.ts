import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { LaundryService } from '../services/laundry.service';

@ApiTags('Mobile BFF')
@Controller('v1/mobile')
export class MobileBffController {
  constructor(private readonly laundryService: LaundryService) {}

  @Get('operations')
  @ApiOperation({
    summary: 'Mengambil payload ringkas operasional lapangan untuk Mobile',
  })
  getOperations() {
    return this.laundryService.getMobileOperations();
  }
}
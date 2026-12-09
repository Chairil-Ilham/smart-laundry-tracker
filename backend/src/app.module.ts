import { Module } from '@nestjs/common';
import { DesktopBffController } from './application/controllers/desktop-bff.controller';
import { MobileBffController } from './application/controllers/mobile-bff.controller';
import { SharedOperationsController } from './application/controllers/shared-operations.controller';
import { LaundryService } from './application/services/laundry.service';
import { LAUNDRY_REPOSITORY } from './domain/repositories/laundry.repository.interface';
import { InMemoryLaundryRepository } from './infrastructure/repositories/in-memory-laundry.repository';

@Module({
  controllers: [
    DesktopBffController,
    MobileBffController,
    SharedOperationsController,
  ],
  providers: [
    LaundryService,
    {
      provide: LAUNDRY_REPOSITORY,
      useClass: InMemoryLaundryRepository,
    },
  ],
})
export class AppModule {}
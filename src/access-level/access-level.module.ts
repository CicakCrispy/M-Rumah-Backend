import { Module } from '@nestjs/common';
import { AccessLevelService } from './access-level.service';
import { AccessLevelController } from './access-level.controller';
import { PrismaModule } from 'prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AccessLevelController],
  providers: [AccessLevelService],
  exports: [AccessLevelService]
})
export class AccessLevelModule {}

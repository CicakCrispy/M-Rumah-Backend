import { Module } from '@nestjs/common';
import { SourceFundsService } from './source-funds.service';
import { SourceFundsController } from './source-funds.controller';
import { PrismaModule } from 'prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [SourceFundsController],
    providers: [SourceFundsService],
    exports: [SourceFundsService],
})
export class SourceFundsModule {}

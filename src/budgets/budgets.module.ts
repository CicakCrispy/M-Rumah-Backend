import { Module } from '@nestjs/common';
import { PrismaModule } from 'prisma/prisma.module';
import { BudgetController } from './budgets.controller';
import { BudgetService } from './budgets.service';


@Module({
  imports: [PrismaModule],
  controllers: [BudgetController],
  providers: [BudgetService],
  exports: [BudgetService],
})
export class BudgetModule {}

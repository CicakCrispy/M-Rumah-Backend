import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from 'prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './users/users.module';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD, APP_FILTER } from '@nestjs/core';
import { AccessLevelModule } from './access-level/access-level.module';
import { TasksModule } from './tasks/tasks.module';
import { ProductsModule } from './products/products.module';
import { SourceFundsModule } from './source-funds/source-funds.module';
import { AllExceptionsFilter } from './common/filters/http-exeption.filter';
import { HousesModule } from './houses/houses.module';
import { BudgetModule } from './budgets/budgets.module';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),

// Rate limiting: max 20 request per 60 detik per IP
    ThrottlerModule.forRoot([{
        ttl: 60000,
        limit: 20,
    }]),

        AuthModule,
        PrismaModule,
        UsersModule,
        AccessLevelModule,
        TasksModule,
        ProductsModule,
        BudgetModule,
        SourceFundsModule,
        HousesModule,
    ],
        providers: [
// Ini buat rate limiting secara global
        { provide: APP_GUARD, useClass: ThrottlerGuard },
// Ini untuk error handler global
        { provide: APP_FILTER, useClass: AllExceptionsFilter },
    ],
})
export class AppModule {}
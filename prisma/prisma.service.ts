import { Injectable } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient {
    
    constructor(configService: ConfigService) {
        const url = configService.get<string>('DATABASE_URL');

        if (!url) {
            throw new Error('DATABASE_URL is not defined');
        }

        const pool = new Pool({
            connectionString: url,
        });

        const adapter = new PrismaPg(pool);

        super({ adapter });
    }
}
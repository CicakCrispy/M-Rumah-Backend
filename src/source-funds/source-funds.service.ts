import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { CreateSourceFundDto } from './dto/create-source-fund.dto';
import { UpdateSourceFundDto } from './dto/update-source-fund.dto';

@Injectable()
export class SourceFundsService {
    constructor(private readonly prisma: PrismaService) {}

    async create(dto: CreateSourceFundDto) {
        const existing = await this.prisma.sourceFund.findFirst({
            where: { name: { equals: dto.name, mode: 'insensitive' } },
        });
        if (existing) throw new BadRequestException(`Sumber dana "${dto.name}" sudah ada`);

        return this.prisma.sourceFund.create({ data: dto });
    }

    async findAll() {
        return this.prisma.sourceFund.findMany({
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(id: string) {
        const sourceFund = await this.prisma.sourceFund.findUnique({
            where: { id },
        });
        if (!sourceFund) throw new NotFoundException(`Sumber dana "${id}" tidak ditemukan`);
        return sourceFund;
    }

    async update(id: string, dto: UpdateSourceFundDto) {
        await this.findOne(id);

        if (dto.name) {
            const conflict = await this.prisma.sourceFund.findFirst({
                where: { name: { equals: dto.name, mode: 'insensitive' }, NOT: { id } },
            });
            if (conflict) throw new BadRequestException(`Sumber dana "${dto.name}" sudah ada`);
        }

        return this.prisma.sourceFund.update({
            where: { id },
            data: dto,
        });
    }

    async remove(id: string) {
        const sourceFund = await this.findOne(id); 
        return { message: `Sumber dana "${sourceFund.name}" berhasil dihapus` };
    }
}

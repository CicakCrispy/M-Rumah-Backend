import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';
import { QueryBudgetDto } from './dto/query-budget.dto';
import { PrismaService } from 'prisma/prisma.service';

@Injectable()
export class BudgetService {
    constructor(private readonly prisma: PrismaService) {}

// Hitung total dari items //
    private calculateTotal(items: { budgetAmount: number; quantity: number }[]): number {
        return items.reduce((sum, item) => sum + item.budgetAmount * item.quantity, 0);
    }

// CREATE //
    async create(dto: CreateBudgetDto) {
        const existing = await this.prisma.budget.findUnique({
            where: { documentNo: dto.documentNo },
        });
        if (existing) {
            throw new BadRequestException(`Document No "${dto.documentNo}" sudah digunakan`);
    }

        const totalBudget = dto.totalBudget ?? this.calculateTotal(
            dto.items.map((item) => ({
            budgetAmount: item.budgetAmount,
            quantity: item.quantity,
        }))
    );

        return this.prisma.budget.create({
            data: {
                documentNo: dto.documentNo,
                date: new Date(dto.date),
                totalBudget,
                note: dto.note,
            items: {
                create: dto.items.map((item) => ({
                description: item.description,
                quantity: item.quantity,
                budgetAmount: item.budgetAmount,
                usedAmount: item.usedAmount ?? 0,
                })),
            },
        },
        include: { items: true },
        });
    }

// FIND ALL //
    async findAll(query: QueryBudgetDto) {
        const { page = 1, limit = 10, documentNo, dateFrom, dateTo, note } = query;
        const skip = (page - 1) * limit;

        const where: any = {};

        if (documentNo) {
            where.documentNo = { contains: documentNo, mode: 'insensitive' };
            }
        if (note) {
            where.note = { contains: note, mode: 'insensitive' };
            }
        if (dateFrom || dateTo) {
            where.date = {
                ...(dateFrom && { gte: new Date(dateFrom) }),
                ...(dateTo && { lte: new Date(dateTo) }),
            };
        }

        const [data, total] = await this.prisma.$transaction([
            this.prisma.budget.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: { items: true },
                }),
            this.prisma.budget.count({ where }),
            ]);

        return {
            data,
            meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            },
        };
    }

// FIND ONE //
    async findOne(id: string) {
        const budget = await this.prisma.budget.findUnique({
            where: { id },
            include: { items: true },
            });
        if (!budget) throw new NotFoundException(`Budget dengan id "${id}" tidak ditemukan`);
        return budget;
    }

  // UPDATE //
    async update(id: string, dto: UpdateBudgetDto) {
        await this.findOne(id); // validasi exists

        if (dto.documentNo) {
        const conflict = await this.prisma.budget.findFirst({
        where: { documentNo: dto.documentNo, NOT: { id } },
        });
        if (conflict) {
            throw new BadRequestException(`Document No "${dto.documentNo}" sudah digunakan`);
        }
    }

// Hapus items lama lalu insert ulang jika ada perubahan items
        if (dto.items) {
            await this.prisma.budgetItem.deleteMany({ where: { budgetId: id } });
        }

        const totalBudget = dto.items
        ? (dto.totalBudget ?? this.calculateTotal(
            dto.items.map((item) => ({
                budgetAmount: item.budgetAmount ?? 0,
                quantity: item.quantity ?? 1,
            }))
        ))
        : dto.totalBudget;

        return this.prisma.budget.update({
            where: { id },
            data: {
                ...(dto.documentNo && { documentNo: dto.documentNo }),
                ...(dto.date && { date: new Date(dto.date) }),
                ...(totalBudget !== undefined && { totalBudget }),
                ...(dto.note !== undefined && { note: dto.note }),
                ...(dto.items && {
            items: {
                create: dto.items.map((item) => ({
                    description: item.description ?? '',
                    quantity: item.quantity ?? 1,
                    budgetAmount: item.budgetAmount ?? 0,
                    usedAmount: item.usedAmount ?? 0,
                    }))},
                }),
            },
            include: { items: true },
        });
    }

// DELETE //
    async remove(id: string) {
        await this.findOne(id); // validasi exists
        await this.prisma.budget.delete({ where: { id } });
        return { message: `Budget "${id}" berhasil dihapus` };
    }

// UPDATE USED AMOUNT per item //
    async updateUsedAmount(budgetId: string, itemId: string, usedAmount: number) {
        await this.findOne(budgetId);

        const item = await this.prisma.budgetItem.findFirst({
            where: { id: itemId, budgetId },
            });
        if (!item) throw new NotFoundException(`Item "${itemId}" tidak ditemukan pada budget ini`);

        if (usedAmount > item.budgetAmount) {
            throw new BadRequestException('Used amount melebihi budget amount');
            }

        return this.prisma.budgetItem.update({
            where: { id: itemId },
            data: { usedAmount },
        });
    }
}

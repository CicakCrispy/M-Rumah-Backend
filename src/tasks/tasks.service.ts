import { Injectable, NotFoundException} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { CreateTaskDto } from './dto/create-tasks.dto';
import { QueryTaskDto, UpdateTaskDto, UpdateTaskStatusDto } from './dto/update-tasks.dto';
import { TaskReferenceType } from '@prisma/client';

@Injectable()
export class TasksService {

    constructor(private readonly prisma: PrismaService) {}

    async create(userId: string, dto: CreateTaskDto) {
        return this.prisma.task.create({
            data: {
                ...dto,
                userId,
            },
        });
    }

    async findAll(userId: string, query: QueryTaskDto) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const skip = (page - 1) * limit;

        const where = {
            userId,
            ...(query.status !== undefined && { status: query.status }),
            ...(query.referenceType !== undefined && { referenceType: query.referenceType }),
            ...(query.referenceId !== undefined && { referenceId: query.referenceId }),
        };

        const [data, total] = await this.prisma.$transaction([
            this.prisma.task.findMany({
                where,
                select: {
                    id: true,
                    title: true,
                    status: true,
                    createdAt: true,
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.task.count({ where }),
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

    async findOne(userId: string, id: string) {
        const task = await this.prisma.task.findFirst({
            where: { id, userId }, 
        });

        if (!task) throw new NotFoundException('Task tidak ditemukan atau akses ditolak');
        return task;
    }

    async update(userId: string, id: string, dto: UpdateTaskDto) {
        await this.findOne(userId, id);

        return this.prisma.task.update({
            where: { id },
            data: dto,
        });
    }

    async updateStatus(userId: string, id: string, dto: UpdateTaskStatusDto) {
        await this.findOne(userId, id);

        return this.prisma.task.update({
            where: { id },
            data: { status: dto.status },
        });
    }

    async remove(userId: string, id: string) {
        await this.findOne(userId, id);

        return this.prisma.task.delete({ where: { id } });
    }

    async findByReference(
        userId: string,
        referenceId: string,
        referenceType: TaskReferenceType,
    ) {
        return this.prisma.task.findMany({
            where: { userId, referenceId, referenceType },
            orderBy: { createdAt: 'desc' },
        });
    }

}

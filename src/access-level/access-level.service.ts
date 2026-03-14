import {Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { CreateAccessLevelDto } from './dto/create-access.dto';
import { UpdateAccessLevelDto } from './dto/update-access.dto';


@Injectable()
export class AccessLevelService {
    constructor(private readonly prisma: PrismaService) {}

    async create(dto: CreateAccessLevelDto) {
        const existing = await this.prisma.accessLevel.findFirst({
            where: { name: dto.name },
        });

        if (existing) {
            throw new ConflictException(`Access level "${dto.name}" already exists`);
        }

        return this.prisma.accessLevel.create({
            data: {
                name: dto.name,
                permissions: dto.permissions?.length
            ? {
                create: dto.permissions.map((item) => ({ menuKey: item.menuKey })),
                }
            : undefined,
            },
            include: { permissions: true },
        });
    }

    async findAll() {
        return this.prisma.accessLevel.findMany({
            include: {
                permissions: true,
                _count: { select: { users: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(id: string) {
        const accessLevel = await this.prisma.accessLevel.findUnique({
            where: { id },
            include: {
                permissions: true,
                users: {
                    select: { id: true, name: true, email: true },
                    },
                },
            });

        if (!accessLevel) {
            throw new NotFoundException(`Access level with id "${id}" not found`);
        }

        return accessLevel;
    }

    async update(id: string, dto: UpdateAccessLevelDto) {
        await this.findOne(id);

        return this.prisma.accessLevel.update({
            where: { id },
            data: {
                name: dto.name,
                permissions: dto.permissions
            ? {
                deleteMany: { accessLevelId: id },
                create: dto.permissions.map((p) => ({ menuKey: p.menuKey })),
                }
                : undefined,
            },
            include: { permissions: true },
        });
    }

    async remove(id: string) {
        await this.findOne(id);

        await this.prisma.menuPermission.deleteMany({
            where: { accessLevelId: id },
        });

        return this.prisma.accessLevel.delete({
            where: { id },
        });
    }

    async syncPermissions(id: string, menuKeys: string[]) {
        await this.findOne(id);

        return this.prisma.$transaction([
            this.prisma.menuPermission.deleteMany({ where: { accessLevelId: id } }),
            this.prisma.menuPermission.createMany({
                data: menuKeys.map((key) => ({ menuKey: key, accessLevelId: id })),
            }),
        ]);
    }
}

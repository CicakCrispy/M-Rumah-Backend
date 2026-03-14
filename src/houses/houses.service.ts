import { BadRequestException, Injectable, NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { CreateHouseDto } from './dto/create-house.dto';
import { UpdateHouseDto } from './dto/update-house.dto';
import { QueryHouseDto } from './dto/query-house.dto';
import { AddPhotoDto } from './dto/add-photo.dto';

@Injectable()
export class HousesService {
    constructor(private readonly prisma: PrismaService) {}

// HELPERS //
    private async findHouseOrThrow(id: string) {
        const house = await this.prisma.house.findUnique({
            where: { id },
            include: {
                photos: true,
                rooms: true,
                responsible: {
                    select: { id: true, name: true, email: true },
                },
            },
        });
        if (!house) throw new NotFoundException(`Rumah dengan id "${id}" tidak ditemukan`);
        return house;
    }

// HOUSE CRUD //
    async create(dto: CreateHouseDto) {
        const { photos, ...houseData } = dto;

        // Validasi responsibleId jika diisi
        if (houseData.responsibleId) {
            const user = await this.prisma.user.findUnique({
                where: { id: houseData.responsibleId },
            });
            if (!user) throw new NotFoundException(`User "${houseData.responsibleId}" tidak ditemukan`);
        }

        return this.prisma.house.create({
            data: {
                ...houseData,
                ...(photos?.length && {
                    photos: {
                        create: photos.map((url) => ({ url })),
                    },
                }),
            },
            include: {
                photos: true,
                rooms: true,
                responsible: {
                    select: { id: true, name: true, email: true },
                },
            },
        });
    }

    async findAll(query: QueryHouseDto) {
        const { page = 1, limit = 10, search, responsibleId } = query;
        const skip = (page - 1) * limit;

        const where: any = {
            ...(responsibleId && { responsibleId }),
            ...(search && {
                OR: [
                    { name: { contains: search, mode: 'insensitive' } },
                    { address: { contains: search, mode: 'insensitive' } },
                ],
            }),
        };

        const [data, total] = await this.prisma.$transaction([
            this.prisma.house.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    photos: true,
                    rooms: true,
                    responsible: {
                        select: { id: true, name: true, email: true },
                    },
                },
            }),
            this.prisma.house.count({ where }),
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

    async findOne(id: string) {
        return this.findHouseOrThrow(id);
    }

    async update(id: string, dto: UpdateHouseDto) {
        await this.findHouseOrThrow(id);

        const { photos, ...houseData } = dto;

        // Validasi responsibleId jika diubah
        if (houseData.responsibleId) {
            const user = await this.prisma.user.findUnique({
                where: { id: houseData.responsibleId },
            });
            if (!user) throw new NotFoundException(`User "${houseData.responsibleId}" tidak ditemukan`);
        }

        return this.prisma.house.update({
            where: { id },
            data: {
                ...houseData,
                // Jika photos dikirim, replace semua foto lama
                ...(photos && {
                    photos: {
                        deleteMany: { houseId: id },
                        create: photos.map((url) => ({ url })),
                    },
                }),
            },
            include: {
                photos: true,
                rooms: true,
                responsible: {
                    select: { id: true, name: true, email: true },
                },
            },
        });
    }

    async remove(id: string) {
    await this.findHouseOrThrow(id);
    await this.prisma.house.delete({ where: { id } });
    return { message: `Rumah "${id}" berhasil dihapus` };
}

// PHOTO //
    async addPhoto(houseId: string, dto: AddPhotoDto) {
        await this.findHouseOrThrow(houseId);

        return this.prisma.housePhoto.create({
            data: { url: dto.url, houseId },
        });
    }

    async removePhoto(houseId: string, photoId: string) {
        await this.findHouseOrThrow(houseId);

        const photo = await this.prisma.housePhoto.findFirst({
            where: { id: photoId, houseId },
        });
        if (!photo) throw new NotFoundException(`Foto "${photoId}" tidak ditemukan pada rumah ini`);

        await this.prisma.housePhoto.delete({ where: { id: photoId } });
        return { message: `Foto berhasil dihapus` };
    }

    async getPhotos(houseId: string) {
        await this.findHouseOrThrow(houseId);

        return this.prisma.housePhoto.findMany({
            where: { houseId },
            orderBy: { id: 'asc' },
        });
    }
}

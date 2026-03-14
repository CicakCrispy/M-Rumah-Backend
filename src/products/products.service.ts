import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto } from './dto/query-product.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { CreateUnitDto } from './dto/create-unit.dto';

@Injectable()
export class ProductsService {
    constructor(private readonly prisma: PrismaService) {}

    // ─── HELPERS ──────────────────────────────────────────────────────────────
    private async validateCategoryExists(categoryId: string) {
        const category = await this.prisma.productCategory.findUnique({
            where: { id: categoryId },
        });
        if (!category) throw new NotFoundException(`Category "${categoryId}" tidak ditemukan`);
        return category;
    }

    private async validateUnitExists(unitId: string) {
        const unit = await this.prisma.productUnit.findUnique({
            where: { id: unitId },
        });
        if (!unit) throw new NotFoundException(`Unit "${unitId}" tidak ditemukan`);
        return unit;
    }

    // ─── PRODUCT CRUD ─────────────────────────────────────────────────────────
    async create(dto: CreateProductDto) {
        const existing = await this.prisma.product.findUnique({
            where: { code: dto.code },
        });
        if (existing) throw new BadRequestException(`Kode produk "${dto.code}" sudah digunakan`);

        await this.validateCategoryExists(dto.categoryId);
        await this.validateUnitExists(dto.unitId);

        return this.prisma.product.create({
            data: dto,
            include: { category: true, unit: true },
        });
    }

    async findAll(query: QueryProductDto) {
        const { page = 1, limit = 10, search, categoryId, unitId } = query;
        const skip = (page - 1) * limit;

        const where: any = {
            ...(categoryId && { categoryId }),
            ...(unitId && { unitId }),
            ...(search && {
                OR: [
                    { name: { contains: search, mode: 'insensitive' } },
                    { code: { contains: search, mode: 'insensitive' } },
                ],
            }),
        };

        const [data, total] = await this.prisma.$transaction([
            this.prisma.product.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: { category: true, unit: true },
            }),
            this.prisma.product.count({ where }),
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
        const product = await this.prisma.product.findUnique({
            where: { id },
            include: { category: true, unit: true },
        });
        if (!product) throw new NotFoundException(`Produk dengan id "${id}" tidak ditemukan`);
        return product;
    }

    async update(id: string, dto: UpdateProductDto) {
        await this.findOne(id);

        if (dto.code) {
            const conflict = await this.prisma.product.findFirst({
                where: { code: dto.code, NOT: { id } },
            });
            if (conflict) throw new BadRequestException(`Kode produk "${dto.code}" sudah digunakan`);
        }

        if (dto.categoryId) await this.validateCategoryExists(dto.categoryId);
        if (dto.unitId) await this.validateUnitExists(dto.unitId);

        return this.prisma.product.update({
            where: { id },
            data: dto,
            include: { category: true, unit: true },
        });
    }

    async remove(id: string) {
        await this.findOne(id);
        await this.prisma.product.delete({ where: { id } });
        return { message: `Produk "${id}" berhasil dihapus` };
    }

    // ─── CATEGORY CRUD ────────────────────────────────────────────────────────
    async createCategory(dto: CreateCategoryDto) {
        const existing = await this.prisma.productCategory.findFirst({
            where: { name: { equals: dto.name, mode: 'insensitive' } },
        });
        if (existing) throw new BadRequestException(`Kategori "${dto.name}" sudah ada`);

        return this.prisma.productCategory.create({ data: dto });
    }

    async findAllCategories() {
        return this.prisma.productCategory.findMany({
            include: { _count: { select: { products: true } } },
            orderBy: { name: 'asc' },
        });
    }

    async removeCategory(id: string) {
        const category = await this.prisma.productCategory.findUnique({ where: { id } });
        if (!category) throw new NotFoundException(`Kategori "${id}" tidak ditemukan`);

        // Cegah hapus kategori yang masih dipakai produk
        const productCount = await this.prisma.product.count({ where: { categoryId: id } });
        if (productCount > 0) {
            throw new BadRequestException(`Kategori masih digunakan oleh ${productCount} produk`);
        }

        await this.prisma.productCategory.delete({ where: { id } });
        return { message: `Kategori "${category.name}" berhasil dihapus` };
    }

    // ─── UNIT CRUD ────────────────────────────────────────────────────────────
    async createUnit(dto: CreateUnitDto) {
        const existing = await this.prisma.productUnit.findFirst({
            where: { name: { equals: dto.name, mode: 'insensitive' } },
        });
        if (existing) throw new BadRequestException(`Unit "${dto.name}" sudah ada`);

        return this.prisma.productUnit.create({ data: dto });
    }

    async findAllUnits() {
        return this.prisma.productUnit.findMany({
            include: { _count: { select: { products: true } } },
            orderBy: { name: 'asc' },
        });
    }

    async removeUnit(id: string) {
        const unit = await this.prisma.productUnit.findUnique({ where: { id } });
        if (!unit) throw new NotFoundException(`Unit "${id}" tidak ditemukan`);

        const productCount = await this.prisma.product.count({ where: { unitId: id } });
        if (productCount > 0) {
            throw new BadRequestException(`Unit masih digunakan oleh ${productCount} produk`);
        }

        await this.prisma.productUnit.delete({ where: { id } });
        return { message: `Unit "${unit.name}" berhasil dihapus` };
    }
}

import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { QueryUserDto } from './dto/query-user.dto';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService){}

    /**
     * 
     * Hanya boleh dipanggil dari AuthService.signUp(),
     * Jangan dipanggil langsung dari module lain tanpa melalui alur(flow) auth,
     * Karena buat user baru lewat auth dulu.
     */
    async create(createUserDto: CreateUserDto) {

        const existingUser = await this.prisma.user.findUnique({
            where: {
                email: createUserDto.email
            }
        });

        if(existingUser){
            throw new ConflictException('Email already exist');
        }
        const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
        const user = await this.prisma.user.create({
            data: {
                name: createUserDto.name,
                email: createUserDto.email,
                hashedPassword: hashedPassword
            },
            select: {
                id: true,
                name: true,
                email: true
            }
        });
    return user;
}
    async findAll(query: QueryUserDto) {
    const { page = 1, limit = 10, search } = query;
    const skip = (page - 1) * limit;

    const where: any = {
        ...(search && {
            OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
            ],
        }),
    };

    const [data, total] = await this.prisma.$transaction([
        this.prisma.user.findMany({
            where,
            skip,
            take: limit,
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                name: true,
                email: true,
                accessLevelId: true,
                createdAt: true,
            },
        }),
        this.prisma.user.count({ where }),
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
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                email: true
            }
        });
        
        if(!user){
            throw new NotFoundException('User not found');
        }
        return user;
    }

    async findByEmail(email: string){
        return this.prisma.user.findUnique({
            where: { email }
        });
    }

    async findById(id: string) {
        return this.prisma.user.findUnique({
            where: { id },
        });
    }

    async update(id: string, updateUserDto: UpdateUserDto, requestId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id }
        });

        if(!user) throw new NotFoundException('user not found');
        if(user.id !== requestId) throw new ForbiddenException('akses ditolak');

        const { password, ...rest } = updateUserDto;
        const dataToUpdate: Record<string, any> = { ...rest };

        if (password) {
            dataToUpdate.hashedPassword = await bcrypt.hash(password, 10);
        }

        return this.prisma.user.update({
        where: { id },
        data: dataToUpdate,
        select: {
            id: true,
            name: true,
            email: true
        }
    });
}

    async remove(id: string, requestId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id }
        });
    
        if (!user) throw new NotFoundException('User not found');
        if(user.id !== requestId) throw new ForbiddenException('akses ditolak');

        return this.prisma.user.delete({
            where: { id },
            select: {
                id: true,
                name: true,
                email: true,
            }
    });
}

    async getMyUser(id: string, requestId: string){
        const user = await this.prisma.user.findUnique({where: {id}})
        if (!user) throw new NotFoundException('User not found');
        if(user.id !== requestId) throw new ForbiddenException('akses ditolak');
        
        const {hashedPassword, ...safeUser} = user;
        return safeUser;
    }

}

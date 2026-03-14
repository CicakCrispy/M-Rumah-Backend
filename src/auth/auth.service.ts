import { BadRequestException, ForbiddenException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { SignUpDto } from './dto/sign-up.dto';
import { SignInDto } from './dto/sign-in.dto';
import { PrismaService } from 'prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { Request, Response } from 'express';
import { UsersService } from 'src/users/users.service';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);

    constructor(
        private jwt: JwtService,
        private prisma: PrismaService,
        private usersService: UsersService,
    ) {}

    async signUp(dto: SignUpDto, res: Response) {
        const user = await this.usersService.create(dto);
        const tokens = await this.signToken({ id: user.id, email: user.email });
            await this.saveRefreshToken(user.id, tokens.refreshToken);
            this.setTokenCookies(res, tokens);
            this.logger.log(`New user registered: ${user.email}`);
        return ({ message: 'Registered successfully', user });
    }

    async signIn(dto: SignInDto, res: Response) {
        const foundUser = await this.usersService.findByEmail(dto.email);
        if (!foundUser) throw new BadRequestException('Wrong credentials');

        const isMatch = await bcrypt.compare(dto.password, foundUser.hashedPassword);
        if (!isMatch) throw new UnauthorizedException('Wrong credentials');

        const tokens = await this.signToken({ id: foundUser.id, email: foundUser.email });
        await this.saveRefreshToken(foundUser.id, tokens.refreshToken);
        this.setTokenCookies(res, tokens);
        this.logger.log(`User signed in: ${foundUser.email}`);

        return ({ message: 'Logged in successfully' });
    }

    async signOut(req: Request, res: Response) {
        const token = req.cookies['refresh_token'];
        if (token) {
// Hapus refresh token dari DB agar tidak bisa dipakai lagi
        const hashed = this.hashToken(token);
        await this.prisma.refreshToken.deleteMany({ where: { token: hashed } });
        }
        res.clearCookie('access_token');
        res.clearCookie('refresh_token');
        return ({ message: 'Logged out successfully' });
    }

    async refresh(req: Request, res: Response) {
        const refreshToken = req.cookies['refresh_token'];
        if (!refreshToken) throw new ForbiddenException('Refresh token not found');

// Validasi token di DB
        const hashed = this.hashToken(refreshToken);

        const stored = await this.prisma.refreshToken.findUnique({
            where: { token: hashed},
        });

        if (!stored || stored.expiresAt < new Date()) {
// Kalau expired atau tidak ada, hapus dan tolak
        if (stored) await this.prisma.refreshToken.delete({ where: { token: hashed } });
        throw new ForbiddenException('Refresh token invalid or expired');
    }

    let payload: { sub: string; email: string };
        try {
            payload = await this.jwt.verifyAsync(refreshToken);
        } catch {
        await this.prisma.refreshToken.delete({ where: { token: hashed } });
        throw new ForbiddenException('Invalid refresh token');
        }

// Rotate: hapus token lama, buat token baru (refresh token rotation)
        await this.prisma.refreshToken.delete({ where: { token: hashed } });
        const tokens = await this.signToken({ id: payload.sub, email: payload.email });
        await this.saveRefreshToken(payload.sub, tokens.refreshToken);
        this.setTokenCookies(res, tokens);

        return ({ message: 'Token refreshed successfully' });
    }

// Helpers
    private hashToken(token: string): string { 
        return crypto.createHash('sha256').update(token).digest('hex');
    }

    private async signToken(args: { id: string; email: string }) {
        const payload = { sub: args.id, email: args.email };
        const accessToken = await this.jwt.signAsync(payload, { expiresIn: '1d' });
        const refreshToken = await this.jwt.signAsync(payload, { expiresIn: '7d' });
        return { accessToken, refreshToken };
    }

    private async saveRefreshToken(userId: string, token: string) {
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

// Hapus token lama jika user sudah punya lebih dari 5 sesi aktif
        const hashed = this.hashToken(token);
        const existingTokens = await this.prisma.refreshToken.findMany({
            where: { userId },
            orderBy: { createdAt: 'asc' }, // yang paling lama duluan
        });

        if (existingTokens.length >= 5) {
            const toDelete = existingTokens
                .slice(0, existingTokens.length - 4) // sisakan 4, tambah 1 baru = 5
                .map((t) => t.id);

            await this.prisma.refreshToken.deleteMany({
                where: { id: { in: toDelete } },
            });
        }

        await this.prisma.refreshToken.create({
            data: { token: hashed, userId, expiresAt },
        });
    }

    private setTokenCookies(res: Response, tokens: { accessToken: string; refreshToken: string }) {
        const isProduction = process.env.NODE_ENV === 'production';
        res.cookie('access_token', tokens.accessToken, {
            httpOnly: true,
            secure: isProduction,
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000,
        });
        res.cookie('refresh_token', tokens.refreshToken, {
            httpOnly: true,
            secure: isProduction,
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
    }
}

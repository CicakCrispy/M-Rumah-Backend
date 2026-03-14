import { Injectable, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { Request } from 'express';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    private readonly logger = new Logger(JwtStrategy.name);
    
    constructor(private configService: ConfigService) {
        super({
            jwtFromRequest: ExtractJwt.fromExtractors([
                (req: Request) => {
                    const fromCookie = req?.cookies?.access_token ?? null;
                    const authHeader = req?.headers?.authorization;
                    const fromHeader = authHeader?.startsWith('Bearer ') 
                        ? authHeader.split(' ')[1] 
                        : null;
                    
                    if(process.env.NODE_ENV !== 'production'){
                    this.logger.debug(`Cookie token: ${fromCookie ? 'ADA' : 'TIDAK ADA'}`);
                    this.logger.debug(`Header token: ${fromHeader ? 'ADA' : 'TIDAK ADA'}`);
                    }
                    return fromCookie ?? fromHeader ?? null;
                },
            ]),
            secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
        });
    }

    async validate(payload: { sub: string; email: string }) {
        return { sub: payload.sub, email: payload.email };
    }
}
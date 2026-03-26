import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class IpEmailThrottlerGuard extends ThrottlerGuard {
    protected async getTracker(req: Record<string, any>): Promise<string> {
    const ip = req.ip ?? 'unknown';
    const email = req.body?.email ?? 'unknown';
// kombinasi IP + email
    return `${ip}_${email}`;
    }
}
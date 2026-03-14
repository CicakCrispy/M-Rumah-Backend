
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger(AllExceptionsFilter.name);

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const res = ctx.getResponse<Response>();
        const req = ctx.getRequest<Request>();

        const isDev = process.env.NODE_ENV !== 'production';

        const status =
            exception instanceof HttpException
            ? exception.getStatus()
            : HttpStatus.INTERNAL_SERVER_ERROR;

        const response =
            exception instanceof HttpException
            ? exception.getResponse()
            : 'Internal server error';

        const message =
        typeof response === 'object'
        ? (response as any).message
        : response;

        this.logger.error(
            `${req.method} ${req.url} → ${status}`,
            exception instanceof Error ? exception.stack : String(exception),
        );

        res.status(status).json({
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: req.url,
            message,
            ...(isDev && {
                stack: exception instanceof Error ? exception.stack : undefined,
            }),
        });
    }
}
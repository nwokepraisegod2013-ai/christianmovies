// ─── Transform Interceptor ────────────────────────────────────────────────────
import {
  Injectable, NestInterceptor, ExecutionContext, CallHandler,
  ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Request, Response } from 'express';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, { success: boolean; data: T; message?: string }> {
  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<{ success: boolean; data: T }> {
    return next.handle().pipe(
      map((data) => {
        // Already wrapped (e.g., paginated responses)
        if (data && typeof data === 'object' && 'success' in data) return data;
        return { success: true, data };
      }),
    );
  }
}

// ─── Logging Interceptor ──────────────────────────────────────────────────────

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<Request>();
    const { method, url, ip } = req;
    const start = Date.now();

    return next.handle().pipe(
      tap(() => {
        const res = context.switchToHttp().getResponse<Response>();
        const duration = Date.now() - start;
        const msg = `${method} ${url} ${res.statusCode} — ${duration}ms — ${ip}`;
        if (res.statusCode >= 500) this.logger.error(msg);
        else if (res.statusCode >= 400) this.logger.warn(msg);
        else if (duration > 1000) this.logger.warn(`SLOW: ${msg}`);
        else this.logger.verbose(msg);
      }),
    );
  }
}

// ─── HTTP Exception Filter ────────────────────────────────────────────────────

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    let message = 'Internal server error';
    let details: unknown;

    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      if (typeof response === 'string') {
        message = response;
      } else if (typeof response === 'object' && response !== null) {
        const r = response as Record<string, unknown>;
        message = (r.message as string) ?? message;
        details = r.details ?? (Array.isArray(r.message) ? r.message : undefined);
      }
    } else if (exception instanceof Error) {
      this.logger.error(`Unhandled: ${exception.message}`, exception.stack);
    }

    res.status(status).json({
      success: false,
      statusCode: status,
      message,
      details,
      timestamp: new Date().toISOString(),
      path: req.url,
    });
  }
}

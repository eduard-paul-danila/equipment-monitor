import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  Logger,
  type NestInterceptor,
} from '@nestjs/common';
import type { Request } from 'express';
import { type Observable, tap } from 'rxjs';

/** Logs method, URL and duration. Interceptors wrap the handler's Observable, so RxJS operators apply. */
@Injectable()
export class TimingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<Request>();
    const started = performance.now();
    return next.handle().pipe(
      tap({
        complete: () =>
          this.logger.log(
            `${req.method} ${req.originalUrl} ${Math.round(performance.now() - started)}ms`,
          ),
      }),
    );
  }
}

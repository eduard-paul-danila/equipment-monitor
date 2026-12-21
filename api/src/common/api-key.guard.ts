import { timingSafeEqual } from 'node:crypto';
import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';

/** Write endpoints need the x-api-key header. A stand-in for JWT auth, to keep the demo small. */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  private readonly key = Buffer.from(process.env.API_KEY ?? 'dev-key');

  canActivate(context: ExecutionContext): boolean {
    const header = context.switchToHttp().getRequest<Request>().header('x-api-key') ?? '';
    const given = Buffer.from(header);
    if (given.length !== this.key.length || !timingSafeEqual(given, this.key)) {
      throw new UnauthorizedException('Missing or invalid API key');
    }
    return true;
  }
}

import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { TimingInterceptor } from './common/timing.interceptor.js';

/** Shared by main.ts and the e2e tests, so the tests run the same pipeline as the real app. */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  app.useGlobalInterceptors(new TimingInterceptor());
}

import type { HttpInterceptorFn } from '@angular/common/http';

/** Functional interceptor: adds the API key to write requests. In a real app this would be a JWT. */
export const apiKeyInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.method === 'GET' || !req.url.startsWith('/api/')) return next(req);
  return next(req.clone({ setHeaders: { 'x-api-key': 'dev-key' } }));
};

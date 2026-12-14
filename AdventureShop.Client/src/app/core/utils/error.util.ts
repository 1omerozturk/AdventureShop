import { HttpErrorResponse } from '@angular/common/http';

export function extractErrors(err: unknown): string[] {
  if (!(err instanceof HttpErrorResponse)) return ['Beklenmeyen bir hata oluştu.'];
  if (err.status === 0) return ['Sunucuya ulaşılamadı. API çalışıyor mu?'];

  const body = err.error;

  // AuthResult: { errors:string[] }
  if (Array.isArray(body?.errors)) return body.errors;

  // ValidationProblemDetails: {errors: { Alan:string[] }}
  if (body?.errors && typeof body.errors == 'object') {
    return Object.values(body.errors as Record<string, string[]>).flat();
  }

  return [body?.title ?? 'İşlem başarısız oldu.'];
}

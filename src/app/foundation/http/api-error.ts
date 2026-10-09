import { HttpErrorResponse } from '@angular/common/http';
export interface UserFacingError { message: string; property?: string; }
export function apiErrorMessages(error: HttpErrorResponse): UserFacingError[] {
  let body = error?.error;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  const id = typeof body?.requestId === 'string' && /^[0-9a-f-]{36}$/i.test(body.requestId)
    ? body.requestId : error?.headers?.get('X-Request-Id');
  const tracking = id && /^[0-9a-f-]{36}$/i.test(id) ? ` شماره پیگیری: ${id}` : '';
  const defaults: Record<number, string> = {
    0: 'ارتباط برقرار نشد؛ نتیجه عملیات مشخص نیست. پیش از ارسال دوباره، وضعیت را بررسی کنید.',
    401: 'نشست شما معتبر نیست؛ دوباره وارد شوید.',
    403: 'دسترسی لازم برای این عملیات وجود ندارد.',
    404: 'اطلاعات موردنظر پیدا نشد؛ انتخاب خود را بررسی کنید.',
    409: 'اطلاعات تغییر کرده یا عملیات تکراری است؛ وضعیت فعلی را بررسی کنید.',
    429: 'درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.',
  };
  if (!error?.status || error.status >= 500 || defaults[error.status]) {
    return [{ message: (defaults[error?.status ?? 0] ?? 'خطا در پردازش؛ نتیجه عملیات را با شماره پیگیری بررسی کنید.') + tracking }];
  }
  const value = body?.errors ?? body?.message;
  const items = (Array.isArray(value) ? value : [value]).map(item => ({
    message: typeof item === 'string' ? item : item?.message,
    ...(typeof item?.property === 'string' ? { property: item.property } : {}),
  })).filter(item => typeof item.message === 'string' && item.message.length > 0);
  // Technical English errors/HTML/stacks must not be the only user explanation.
  return items.length ? items.map(item => ({ ...item,
    message: (/[\u0600-\u06ff]/.test(item.message) && !/<[^>]+>|\bat\s+\S+\s*\(/.test(item.message)
      ? item.message : 'مقدار واردشده معتبر نیست؛ فیلد مشخص‌شده را بررسی کنید.') + tracking,
  })) : [{ message: 'درخواست قابل انجام نیست؛ اطلاعات فرم را بررسی کنید.' + tracking }];
}

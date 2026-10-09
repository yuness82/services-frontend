import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, defer, throwError } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ToastService } from '../../@services/toast.service';
import { RequestActivityService } from './request-activity.service';
import { apiErrorMessages } from './api-error';

export function isLoanApi(url: string, base: string): boolean {
  try {
    const target = new URL(url, window.location.origin);
    const api = new URL(base, window.location.origin);
    const prefix = api.pathname.replace(/\/$/, '');
    return target.origin === api.origin && (target.pathname === prefix || target.pathname.startsWith(prefix + '/'));
  } catch { return false; }
}
@Injectable()
export class FoundationHttpInterceptor implements HttpInterceptor {
  constructor(private readonly activity: RequestActivityService, private readonly toast: ToastService) {}
  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return defer(() => {
      const finish = this.activity.begin();
      // Correlation is not authorization or an idempotency key; never set it on third-party requests.
      const outgoing = isLoanApi(request.url, environment.apiUrl) && globalThis.crypto?.randomUUID
        ? request.clone({ setHeaders: { 'X-Request-Id': globalThis.crypto.randomUUID() } }) : request;
      return defer(() => next.handle(outgoing)).pipe(
        catchError((error: HttpErrorResponse) => {
          this.toast.toastSubject.next(apiErrorMessages(error));
          return throwError(() => error); // Preserve status, domain code and original identity for callers.
        }),
        finalize(finish),
      );
    });
  }
}

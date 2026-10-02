import {
    HttpErrorResponse,
    HttpEvent,
    HttpHandler,
    HttpHeaders,
    HttpInterceptor,
    HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, from, throwError } from 'rxjs';
import { catchError, filter, finalize, switchMap, take } from 'rxjs/operators';
import { ToastService } from './toast.service';
import { AuthService } from './auth-service/auth.service';

@Injectable()
export class HttpInterceptorSerivce implements HttpInterceptor {
    private refreshTokenInProgress = false;
    private refreshTokenSubject = new BehaviorSubject(null);

    constructor(
        private toastService: ToastService,
        private authService: AuthService
    ) { }

    intercept(
        request: HttpRequest<any>,
        next: HttpHandler
    ): Observable<HttpEvent<any>> {
        return next.handle(this.addAuthToken(request)).pipe(
            catchError((requestError: HttpErrorResponse) => {
                if (Array.isArray(requestError?.error?.message))
                    this.toastService.toastSubject.next(
                        requestError.error.message
                    );

                // 400: قبلاً JSON.parse روی بدنه اجرا می‌شد (روی آبجکت crash می‌کرد).
                // حالا هم رشته JSON و هم آبجکت به صورت امن خوانده می‌شود.
                if (requestError?.status === 400) {
                    const message400 = this.extractErrorMessage(
                        requestError.error
                    );
                    if (Array.isArray(message400))
                        this.toastService.toastSubject.next(message400);
                    else if (typeof message400 === 'string' && message400)
                        this.toastService.toastSubject.next([
                            { message: message400 },
                        ]);
                }

                if (requestError && requestError.status === 401) {
                    const token = this.authService.accessToken;

                    if (token) {
                        if (this.refreshTokenInProgress) {
                            return this.refreshTokenSubject.pipe(
                                filter((result) => result),
                                take(1),
                                switchMap(() =>
                                    next.handle(this.addAuthToken(request))
                                )
                            );
                        } else {
                            this.refreshTokenSubject.next(null);
                            this.refreshTokenInProgress = true;
                            return from(this.authService.refreshToken()).pipe(
                                switchMap(() => {
                                    const clonedReq = request.clone({
                                        setHeaders: {
                                            Authorization: `Bearer ${this.authService.accessToken}`,
                                        },
                                    });
                                    this.refreshTokenSubject.next(this.authService.accessToken);
                                    return next.handle(clonedReq);
                                }),
                                catchError(() => {
                                    this.authService.login();
                                    return throwError(requestError.error);
                                }),
                                finalize(
                                    () => (this.refreshTokenInProgress = false)
                                )
                            );
                        }

                    }
                }

                // به جای new Error(message) خودِ HttpErrorResponse برگردانده می‌شود تا
                // `.status` و بدنه `.error` (حاوی `code`) برای caller ها حفظ شود.
                // متن `.message` دقیقاً مثل قبل است؛ رفتار 401/refresh هم دست نخورده.
                return throwError(() => requestError);
            })
        );
    }

    /**
     * استخراج امن پیام از بدنه خطا. اگر بدنه رشته JSON باشد parse می‌شود؛
     * روی آبجکت هرگز JSON.parse اجرا نمی‌شود.
     */
    private extractErrorMessage(body: any): unknown {
        if (body == null) return null;
        if (typeof body === 'string') {
            try {
                const parsed = JSON.parse(body);
                return parsed && typeof parsed === 'object'
                    ? parsed.message ?? null
                    : null;
            } catch {
                return null;
            }
        }
        if (typeof body === 'object') return body.message ?? null;
        return null;
    }

    addAuthToken(request: HttpRequest<any>) {
        const addHeaders = request.headers.keys();
        const additionalHeaders = addHeaders.reduce((prev, curr) => {
            Object.assign(prev, { [curr]: request.headers.get(curr) });
            return prev;
        }, {});
        // const token = this.localstorageService.getToken();
        const token = `Bearer ${this.authService.accessToken}`

        if (!token) {
            return request;
        }

        const newHeaders = new HttpHeaders({
            Authorization: token,
            ...additionalHeaders,
        });

        return request.clone({
            headers: newHeaders,
        });
    }
}

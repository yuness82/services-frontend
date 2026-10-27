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
                                    return throwError(() => requestError);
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

    addAuthToken(request: HttpRequest<any>) {
        const addHeaders = request.headers.keys();
        const additionalHeaders = addHeaders.reduce((prev, curr) => {
            Object.assign(prev, { [curr]: request.headers.get(curr) });
            return prev;
        }, {});
        // const token = this.localstorageService.getToken();
        const accessToken = this.authService.accessToken;

        if (!accessToken) {
            return request;
        }

        const newHeaders = new HttpHeaders({
            Authorization: `Bearer ${accessToken}`,
            ...additionalHeaders,
        });

        return request.clone({
            headers: newHeaders,
        });
    }
}

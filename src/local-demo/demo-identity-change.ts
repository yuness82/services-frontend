import { Injectable } from '@angular/core';
import { HttpErrorResponse, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { throwError } from 'rxjs';
/** Only registered by main.demo.ts. A changed cookie must not silently act through an old form. */
@Injectable({ providedIn: 'root' })
export class DemoIdentityChange {
    blocked = false;
}
@Injectable()
export class DemoIdentityChangeInterceptor implements HttpInterceptor {
    constructor(private boundary: DemoIdentityChange) {}
    intercept(request: HttpRequest<unknown>, next: HttpHandler) {
        if (this.boundary.blocked && request.url.split('?')[0] !== '/api/local-demo/session')
            return throwError(
                () => new HttpErrorResponse({ status: 409, error: { code: 'LOCAL_DEMO_PERSONA_CHANGED' } }),
            );
        return next.handle(request);
    }
}

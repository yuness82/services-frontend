import { HttpErrorResponse, HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import {
    EligibilityDemoStatus,
    EligibilityResult,
    EvaluateEligibilityRequest,
} from '@/@interfaces/eligibility/eligibility.interface';

/**
 * ارزیابی صلاحیت دریافت وام – Vertical Slice.
 *
 * فقط فراخوانی واقعی Backend را انجام می‌دهد؛ هیچ داده یا نتیجه ساختگی تولید نمی‌کند.
 * Authorization توسط interceptor موجود (`HttpInterceptorSerivce`) اضافه می‌شود.
 */
@Injectable({
    providedIn: 'root',
})
export class EligibilityService {
    protected endpointUrl: string = `${environment.apiUrl}eligibility/evaluate`;
    protected demoStatusUrl: string = `${environment.apiUrl}eligibility/demo-status`;

    constructor(private httpClient: HttpClient) {}

    /**
     * POST /eligibility/evaluate
     * خطاها به صورت HttpErrorResponse (با `error.error.code`) به بالا منتقل می‌شوند؛
     * پاسخ 200 با `eligible:false` خطا نیست و همانا نتیجه کسب‌وکار است.
     */
    evaluate(
        request: EvaluateEligibilityRequest
    ): Observable<EligibilityResult> {
        return this.httpClient.post<any>(this.endpointUrl, request).pipe(
            map((res) => this.extractResult(res)),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }

    /**
     * GET /eligibility/demo-status
     * آیا Backend در «حالت آزمایشی» (ELIGIBILITY_DEMO_MODE) اجرا می‌شود؟
     * در صورت خطا/نبود endpoint حالت آزمایشی را خاموش تلقی می‌کند (رفتار واقعی).
     */
    getDemoStatus(): Observable<boolean> {
        return this.httpClient.get<any>(this.demoStatusUrl).pipe(
            map((res) => {
                const body = res?.data ?? res;
                return body?.demoMode === true;
            }),
            catchError(() => throwError(() => new Error('demo-status')))
        );
    }

    /**
     * برخی نقاط سیستم پاسخ را داخل `{data: ...}` می‌پیچند.
     * فقط در صورتی unwrap می‌کنیم که واقعاً ساختار eligible داشته باشد؛
     * هیچ مقداری حدس زده نمی‌شود.
     */
    private extractResult(res: any): EligibilityResult {
        if (res && typeof res === 'object' && typeof res.eligible === 'boolean')
            return res as EligibilityResult;
        if (
            res?.data &&
            typeof res.data === 'object' &&
            typeof res.data.eligible === 'boolean'
        )
            return res.data as EligibilityResult;
        return res as EligibilityResult;
    }
}

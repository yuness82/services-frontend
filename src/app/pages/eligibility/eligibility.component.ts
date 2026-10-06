import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MenuItem } from 'primeng/api';
import { BaseItemId } from '@/@enums/BaseItem.enum';
import { ApiErrorBody } from '@/@interfaces/common/ApiError.interface';
import {
    EligibilityDeferredCheck,
    EligibilityReason,
    EligibilityResult,
    EvaluateEligibilityRequest,
} from '@/@interfaces/eligibility/eligibility.interface';
import { BaseItemModel } from '@/@models/base-item.model';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { EligibilityService } from '@/@services/eligibility/eligibility.service';

/** نمایش یک خطای غیرکسب‌وکاری – هرگز معادل `eligible:false` نیست. */
export interface TechnicalErrorView {
    /** کد ماشینی (از `error.error.code` یا معادل استخراج‌شده از HTTP status) */
    code: string;
    description: string;
    rawMessage: string | null;
    statusCode: number | null;
    candidateRuleIds: number[] | null;
    /** آیا کد از سرور آمده یا توسط رابط کاربری تعیین شده است؟ */
    fromServer: boolean;
    /** 'no-rule' یک وضعیت پیکربندی/کسب‌وکار (404) است، نه خرابی فنی. */
    kind: 'technical' | 'no-rule';
}

const TECHNICAL_MESSAGES: Record<string, string> = {
    PERSONNEL_PROVIDER_NOT_REGISTERED:
        'سرویس اطلاعات پرسنلی در بک‌اند ثبت نشده است (پیکربندی ارائه‌دهنده داده). ارزیابی قابل انجام نیست.',
    PERSONNEL_PROVIDER_FAILED:
        'فراخوانی سرویس اطلاعات پرسنلی با خطا مواجه شد و نتیجه قابل اعتماد نیست.',
    LOAN_HISTORY_PROVIDER_NOT_REGISTERED:
        'سرویس سوابق وام در بک‌اند ثبت نشده است (پیکربندی ارائه‌دهنده داده). ارزیابی قابل انجام نیست.',
    LOAN_HISTORY_PROVIDER_FAILED:
        'فراخوانی سرویس سوابق وام با خطا مواجه شد و نتیجه قابل اعتماد نیست.',
    INVALID_PROVIDER_RESPONSE:
        'پاسخ دریافتی از ارائه‌دهنده داده فاقد ساختار معتبر است.',
    INVALID_PROVIDER_DATA:
        'داده دریافتی از ارائه‌دهنده داده نامعتبر است.',
    MISSING_RUNTIME_DATA:
        'بخشی از داده‌های موردنیاز اجرای ارزیابی در دسترس نیست.',
    APPLICABLE_LOAN_RULE_NOT_FOUND:
        'هیچ قانون وام مناسبی برای این شرایط یافت نشد. این وضعیت ناشی از پیکربندی/داده است و نتیجه صلاحیت صادر نشده است.',
    AMBIGUOUS_APPLICABLE_LOAN_RULE:
        'چند قانون وام مناسب یافت شده و امکان انتخاب یکتای قانون وجود ندارد؛ نتیجه صلاحیت صادر نشده است.',
    CONNECTION_FAILED:
        'ارتباط با سرور برقرار نشد (شبکه، TLS یا CORS). هیچ نتیجه‌ای ثبت نشده است.',
    UNAUTHORIZED:
        'نشست کاربری معتبر نیست (401). برای ادامه دوباره وارد شوید.',
    FORBIDDEN: 'دسترسی مجاز نیست (403).',
    INVALID_RESPONSE_BODY:
        'پاسخ دریافتی از سرور فاقد ساختار مورد انتظار است.',
    UNKNOWN_ERROR:
        'خطای فنی غیرمنتظره‌ای هنگام ارزیابی رخ داد و هیچ نتیجه‌ای صادر نشد.',
};

@Component({
    selector: 'aja-eligibility',
    templateUrl: './eligibility.component.html',
})
export class EligibilityComponent implements OnInit {
    stepItems: MenuItem[] = [];
    activeStep = 0;
    fm: FormGroup;

    loanTypes: Partial<BaseItemModel>[] = [];
    paymentMethods: Partial<BaseItemModel>[] = [];
    lookupError = false;
    submitting = false;

    /** فقط زمانی مقدار دارد که پاسخ 200 واقعاً `eligible` داشته باشد. */
    result: EligibilityResult | null = null;
    /** فقط برای شکست‌های فنی/پیکربندی؛ هیچ‌وقت `eligible:false` نیست. */
    technicalError: TechnicalErrorView | null = null;

    constructor(
        private fb: FormBuilder,
        private baseInfoItemService: BaseInfoItemService,
        private eligibilityService: EligibilityService
    ) {}

    ngOnInit(): void {
        this.stepItems = [
            { label: 'اطلاعات پایه' },
            { label: 'شرایط درخواست' },
            { label: 'بازبینی و ارسال' },
            { label: 'نتیجه ارزیابی' },
        ];

        this.fm = this.fb.group({
            personnelId: [null, [Validators.required, Validators.min(1)]],
            loanTypeId: [null, Validators.required],
            evaluationDate: [this.todayIso(), Validators.required],
            requestedAmount: [null],
            requestedDate: [null],
            paymentMethod: [null],
            requestedRepaymentDuration: [null],
        });

        this.loadLookups();
    }

    // ---------------------------------------------------------------- lookups

    loadLookups(): void {
        this.lookupError = false;

        this.baseInfoItemService
            .getAllBaseItemByBaseInfoId(+BaseItemId.loanType)
            .subscribe({
                next: (res) => (this.loanTypes = res as BaseItemModel[]),
                error: () => (this.lookupError = true),
            });

        this.baseInfoItemService
            .getAllBaseItemByBaseInfoId(+BaseItemId.paymentMethod)
            .subscribe({
                next: (res) => (this.paymentMethods = res as BaseItemModel[]),
                error: () => (this.lookupError = true),
            });
    }

    // --------------------------------------------------------------- wizard

    nextStep(): void {
        if (this.activeStep === 0 && this.fm.invalid) {
            this.fm.markAllAsTouched();
            return;
        }
        this.activeStep = Math.min(this.activeStep + 1, 2);
    }

    prevStep(): void {
        if (this.submitting) return;
        this.activeStep = Math.max(this.activeStep - 1, 0);
    }

    restart(): void {
        this.result = null;
        this.technicalError = null;
        this.activeStep = 0;
    }

    // --------------------------------------------------------------- submit

    submit(): void {
        if (this.fm.invalid || this.submitting) {
            this.fm.markAllAsTouched();
            return;
        }

        this.submitting = true;
        this.result = null;
        this.technicalError = null;

        this.eligibilityService.evaluate(this.buildRequest()).subscribe({
            next: (res) => {
                this.submitting = false;
                if (res && typeof res.eligible === 'boolean') {
                    this.result = res;
                } else {
                    this.technicalError =
                        this.buildViewFromHttpStatus(null, null, null);
                }
                this.activeStep = 3;
            },
            error: (err) => {
                this.submitting = false;
                this.technicalError = this.toTechnicalError(err);
                this.activeStep = 3;
            },
        });
    }

    /** فقط فیلدهای پر شده ارسال می‌شوند (فیلدهای اختیاری خالی حذف می‌شوند). */
    private buildRequest(): EvaluateEligibilityRequest {
        const v = this.fm.getRawValue();
        const request: EvaluateEligibilityRequest = {
            personnelId: Number(v.personnelId),
            loanTypeId: Number(v.loanTypeId),
            evaluationDate: v.evaluationDate,
        };

        if (this.isPresent(v.requestedAmount))
            request.requestedAmount = Number(v.requestedAmount);
        if (this.isPresent(v.requestedDate))
            request.requestedDate = v.requestedDate;
        if (this.isPresent(v.paymentMethod))
            request.paymentMethod = v.paymentMethod;
        if (this.isPresent(v.requestedRepaymentDuration))
            request.requestedRepaymentDuration = Number(
                v.requestedRepaymentDuration
            );

        return request;
    }

    private isPresent(value: any): boolean {
        return value !== null && value !== undefined && value !== '';
    }

    // ---------------------------------------------------------- error views

    private toTechnicalError(err: any): TechnicalErrorView {
        const isHttp = err instanceof HttpErrorResponse;
        const statusCode: number | null = isHttp ? err.status : null;
        const body: ApiErrorBody | null =
            isHttp && err.error && typeof err.error === 'object'
                ? (err.error as ApiErrorBody)
                : null;

        const serverCode =
            body && typeof body.code === 'string' && body.code
                ? body.code
                : null;

        let code = serverCode;
        if (!code) {
            if (statusCode === 404) code = 'APPLICABLE_LOAN_RULE_NOT_FOUND';
            else if (statusCode === 409)
                code = 'AMBIGUOUS_APPLICABLE_LOAN_RULE';
            else if (statusCode === 401) code = 'UNAUTHORIZED';
            else if (statusCode === 403) code = 'FORBIDDEN';
            else if (statusCode === 0 || !isHttp) code = 'CONNECTION_FAILED';
            else code = 'UNKNOWN_ERROR';
        }

        return this.buildViewFromHttpStatus(code, statusCode, body, isHttp, err);
    }

    private buildViewFromHttpStatus(
        code: string | null,
        statusCode: number | null,
        body: ApiErrorBody | null,
        isHttp = false,
        err?: any
    ): TechnicalErrorView {
        const finalCode = code || 'INVALID_RESPONSE_BODY';

        let rawMessage = body ? this.messageToText(body.message) : null;
        if (
            !rawMessage &&
            isHttp &&
            typeof err?.error === 'string' &&
            err.error.trim()
        ) {
            rawMessage = String(err.error).trim().substring(0, 300);
        }
        if (!rawMessage && statusCode) {
            rawMessage = `پاسخ HTTP ${statusCode} بدون پیام متنی دریافت شد.`;
        }

        let candidateRuleIds: number[] | null = null;
        if (body && Array.isArray(body.candidateRuleIds)) {
            const ids = body.candidateRuleIds.filter(
                (id) => typeof id === 'number'
            );
            candidateRuleIds = ids.length ? ids : null;
        }

        return {
            code: finalCode,
            description:
                TECHNICAL_MESSAGES[finalCode] ||
                TECHNICAL_MESSAGES['UNKNOWN_ERROR'],
            rawMessage,
            statusCode,
            candidateRuleIds,
            fromServer: !!body && typeof body.code === 'string' && !!body.code,
            kind:
                finalCode === 'APPLICABLE_LOAN_RULE_NOT_FOUND'
                    ? 'no-rule'
                    : 'technical',
        };
    }

    private messageToText(message: unknown): string | null {
        if (typeof message === 'string' && message.trim())
            return message.trim();
        if (Array.isArray(message)) {
            const parts = message
                .map((item) => {
                    if (typeof item === 'string') return item;
                    if (item && typeof item === 'object')
                        return typeof (item as any).message === 'string'
                            ? (item as any).message
                            : '';
                    return '';
                })
                .filter((text) => !!text);
            return parts.length ? parts.join(' | ') : null;
        }
        return null;
    }

    // ------------------------------------------------------------ template

    loanTypeName(): string {
        const id = this.fm?.value?.loanTypeId;
        if (!this.isPresent(id)) return '—';
        const item = this.loanTypes.find((i) => Number(i.id) === Number(id));
        return item?.name ?? String(id);
    }

    paymentMethodName(): string {
        const id = this.fm?.value?.paymentMethod;
        if (!this.isPresent(id)) return '—';
        const item = this.paymentMethods.find(
            (i) => Number(i.id) === Number(id)
        );
        return item?.name ?? String(id);
    }

    formatAmount(): string {
        const value = this.fm?.value?.requestedAmount;
        if (!this.isPresent(value)) return '—';
        const num = Number(value);
        return isNaN(num) ? String(value) : num.toLocaleString('en-US');
    }

    formatDuration(): string {
        const value = this.fm?.value?.requestedRepaymentDuration;
        if (!this.isPresent(value)) return '—';
        return `${value} ماه`;
    }

    reasonMessage(reason: EligibilityReason | string): string {
        if (typeof reason === 'string') return reason || '—';
        if (!reason) return '—';
        return (
            this.messageToText(reason.message) ??
            (typeof reason.code === 'string' ? reason.code : null) ??
            '—'
        );
    }

    reasonCode(reason: EligibilityReason | string): string {
        if (!reason || typeof reason === 'string') return '—';
        return typeof reason.code === 'string' && reason.code
            ? reason.code
            : '—';
    }

    reasonSource(reason: EligibilityReason | string): string {
        if (!reason || typeof reason === 'string') return '—';
        return typeof reason.source === 'string' && reason.source
            ? reason.source
            : '—';
    }

    reasonCondition(reason: EligibilityReason | string): string {
        if (!reason || typeof reason === 'string') return '—';
        const parts = [reason.attribute, reason.operator, reason.expected]
            .filter((part) => this.isPresent(part))
            .map((part) => String(part));
        return parts.length ? parts.join(' ') : '—';
    }

    reasonActual(reason: EligibilityReason | string): string {
        if (!reason || typeof reason === 'string') return '—';
        return this.isPresent(reason.actual) ? String(reason.actual) : '—';
    }

    hasReasonDetails(): boolean {
        const reasons = this.result?.reasons;
        if (!reasons?.length) return false;
        return reasons.some(
            (r) =>
                !!r &&
                typeof r === 'object' &&
                (this.isPresent(r.attribute) ||
                    this.isPresent(r.source) ||
                    this.isPresent(r.operator) ||
                    this.isPresent(r.actual) ||
                    this.isPresent(r.expected))
        );
    }

    deferredText(check: string | EligibilityDeferredCheck): string {
        if (typeof check === 'string') return check || '—';
        if (!check) return '—';
        return (
            this.messageToText(check.message) ??
            (typeof check.code === 'string' ? check.code : null) ??
            '—'
        );
    }

    get hasReasons(): boolean {
        return !!this.result?.reasons?.length;
    }

    get hasDeferredChecks(): boolean {
        return !!this.result?.deferredChecks?.length;
    }

    get hasResult(): boolean {
        return !!this.result && typeof this.result.eligible === 'boolean';
    }

    private todayIso(): string {
        return new Date().toISOString().slice(0, 10);
    }
}

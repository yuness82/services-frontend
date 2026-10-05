import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MenuItem } from 'primeng/api';
import { AttributeDefinitionService } from '@/pages/basic-info/attribute-definition/attribute-definition.service';
import { BaseItemId } from '@/@enums/BaseItem.enum';
import { ApiErrorBody } from '@/@interfaces/common/ApiError.interface';
import {
    DemoPersonnelInput,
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
        'برای نوع وام و تاریخ انتخاب‌شده قانون فعالی وجود ندارد.',
    AMBIGUOUS_APPLICABLE_LOAN_RULE:
        'بیش از یک قانون برای این شرایط معتبر است؛ نتیجه صلاحیت صادر نشده است.',
    CONNECTION_FAILED:
        'ارتباط با سرور برقرار نشد (شبکه، TLS یا CORS). هیچ نتیجه‌ای ثبت نشده است.',
    UNAUTHORIZED:
        'نشست کاربری معتبر نیست (401). برای ادامه دوباره وارد شوید.',
    FORBIDDEN: 'دسترسی مجاز نیست (403).',
    INVALID_RESPONSE_BODY:
        'پاسخ دریافتی از سرور فاقد ساختار مورد انتظار است.',
    UNKNOWN_ERROR:
        'نتیجه صلاحیت صادر نشد؛ خطای فنی غیرمنتظره‌ای رخ داد.',
};

/** ترجمه کد دلیل به جمله فارسی قابل ارائه (بخش ۱۲). */
const REASON_TITLES: Record<string, string> = {
    MAX_PERSON_AGE_EXCEEDED: 'سن متقاضی بیشتر از حد مجاز است',
    MIN_YEAR_OF_SERVICE_NOT_MET: 'سابقه خدمت کافی نیست',
    MAX_YEARS_OF_SERVICE_MALE_EXCEEDED:
        'حداکثر سنوات مجاز آقایان رعایت نشده است',
    MAX_YEARS_OF_SERVICE_FEMALE_EXCEEDED:
        'حداکثر سنوات مجاز بانوان رعایت نشده است',
    MAX_LOAN_VALUE_EXCEEDED: 'مبلغ درخواستی بیشتر از حداکثر مجاز است',
    MAX_REPAYMENT_DURATION_EXCEEDED:
        'مدت بازپرداخت بیشتر از حداکثر مجاز است',
    MAX_PAYMENT_TIMES_EXCEEDED:
        'تعداد دفعات دریافت این وام از حد مجاز گذشته است',
    MIN_INTERVAL_OF_PAYMENTS_NOT_MET:
        'فاصله پرداخت‌های قبلی کمتر از حداقل مجاز است',
    MIN_REPAID_PERCENT_NOT_MET:
        'درصد بازپرداخت وام قبلی کمتر از حداقل مجاز است',
    MIN_REPAID_INSTAL_COUNT_NOT_MET:
        'تعداد اقساط بازپرداخت‌شده کمتر از حداقل مجاز است',
};

/** ترجمه کد بررسی موکول‌شده به فارسی. */
const DEFERRED_TITLES: Record<string, string> = {
    MAX_LOAN_VALUE_NOT_EVALUATED:
        'بررسی حداکثر مبلغ وام انجام نشد (مبلغ درخواستی ارسال نشده است)',
    MAX_REPAYMENT_DURATION_NOT_EVALUATED:
        'بررسی حداکثر مدت بازپرداخت انجام نشد (مدت بازپرداخت ارسال نشده است)',
};

/** ترجمه attributeها به فارسی برای نمایش دلایل. */
const ATTRIBUTE_TITLES: Record<string, string> = {
    Age: 'سن',
    Gender: 'جنسیت',
    YearsOfService: 'سابقه خدمت',
    EmploymentStatus: 'وضعیت استخدام',
    HoghughSabet: 'حقوق ثابت',
    requestedAmount: 'مبلغ درخواستی',
    requestedRepaymentDuration: 'مدت بازپرداخت',
    sameLoanPaymentCount: 'تعداد بازپرداخت همین وام',
    paymentIntervalDays: 'فاصله پرداخت‌ها (روز)',
    previousSameLoanRepaidPercent: 'درصد بازپرداخت وام قبلی',
    previousSameLoanRepaidInstallmentCount:
        'اقساط بازپرداخت‌شده وام قبلی',
};

const OPERATOR_EXPECTED_LABELS: Record<string, string> = {
    '>=': 'حداقل مجاز',
    '<=': 'حداکثر مجاز',
    '>': 'باید بیشتر از',
    '<': 'باید کمتر از',
    '=': 'مقدار مورد انتظار',
    '!=': 'نباید برابر باشد با',
};

interface StepDef {
    key: 'base' | 'demo' | 'request' | 'review' | 'result';
    label: string;
}

@Component({
    selector: 'aja-eligibility',
    templateUrl: './eligibility.component.html',
})
export class EligibilityComponent implements OnInit {
    activeIndex = 0;

    baseForm: FormGroup;
    demoForm: FormGroup;
    requestForm: FormGroup;

    /** true ← حالت آزمایشی فعال، false ← غیرفعال، null ← هنوز status نرسیده. */
    demoMode: boolean | null = null;
    statusLoading = true;

    loanTypes: Partial<BaseItemModel>[] = [];
    paymentMethods: Partial<BaseItemModel>[] = [];
    /** BaseItemهای واقعی attribute «EmploymentStatus» (از base table خود attribute). */
    employmentStatusItems: Partial<BaseItemModel>[] = [];
    lookupError = false;
    employmentLookupError = false;
    submitting = false;

    genderOptions = [
        { label: 'مرد', value: 'MALE' },
        { label: 'زن', value: 'FEMALE' },
    ];

    /** فقط زمانی مقدار دارد که پاسخ 200 واقعاً `eligible` داشته باشد. */
    result: EligibilityResult | null = null;
    /** فقط برای شکست‌های فنی/پیکربندی؛ هیچ‌وقت `eligible:false` نیست. */
    technicalError: TechnicalErrorView | null = null;

    constructor(
        private fb: FormBuilder,
        private baseInfoItemService: BaseInfoItemService,
        private attributeDefinitionService: AttributeDefinitionService,
        private eligibilityService: EligibilityService
    ) {}

    ngOnInit(): void {
        this.baseForm = this.fb.group({
            personnelId: [null, [Validators.required, Validators.min(1)]],
            loanTypeId: [null, Validators.required],
            evaluationDate: [this.todayIso(), Validators.required],
        });

        this.demoForm = this.fb.group({
            demoAge: [null, [Validators.required, Validators.min(0), Validators.max(120)]],
            demoGender: [null, Validators.required],
            demoYearsOfService: [
                null,
                [Validators.required, Validators.min(0), Validators.max(70)],
            ],
            demoHoghughSabet: [
                null,
                [Validators.required, Validators.min(0)],
            ],
            demoEmploymentStatus: [null, Validators.required],
        });

        this.requestForm = this.fb.group({
            requestedAmount: [null],
            requestedDate: [null],
            paymentMethod: [null],
            requestedRepaymentDuration: [null],
        });

        this.loadLookups();
        this.loadDemoStatus();
    }

    // ---------------------------------------------------------------- steps

    get steps(): StepDef[] {
        const steps: StepDef[] = [{ key: 'base', label: 'اطلاعات پایه' }];
        if (this.demoMode === true)
            steps.push({ key: 'demo', label: 'اطلاعات پرسنلی (آزمایشی)' });
        steps.push(
            { key: 'request', label: 'شرایط درخواست' },
            { key: 'review', label: 'بازبینی و ارسال' },
            { key: 'result', label: 'نتیجه ارزیابی' }
        );
        return steps;
    }

    get stepItems(): MenuItem[] {
        return this.steps.map((s) => ({ label: s.label }));
    }

    get currentStep(): StepDef {
        return this.steps[Math.min(this.activeIndex, this.steps.length - 1)];
    }

    stepPosition(key: StepDef['key']): number {
        return this.steps.findIndex((s) => s.key === key);
    }

    nextStep(): void {
        if (this.statusLoading) return;
        const step = this.currentStep;
        if (step.key === 'base' && this.baseForm.invalid) {
            this.baseForm.markAllAsTouched();
            return;
        }
        if (step.key === 'demo' && this.demoForm.invalid) {
            this.demoForm.markAllAsTouched();
            return;
        }
        if (this.activeIndex < this.steps.length - 2)
            this.activeIndex++;
    }

    prevStep(): void {
        if (this.submitting) return;
        this.activeIndex = Math.max(this.activeIndex - 1, 0);
    }

    restart(): void {
        this.result = null;
        this.technicalError = null;
        this.activeIndex = 0;
    }

    /** بازنشانی فقط بخش حالت آزمایشی (دکمه Reset داخل بنر). */
    resetDemoPersonnel(): void {
        this.demoForm.reset({
            demoAge: null,
            demoGender: null,
            demoYearsOfService: null,
            demoHoghughSabet: null,
            demoEmploymentStatus: null,
        });
    }

    // ---------------------------------------------------------------- lookups

    private loadDemoStatus(): void {
        this.statusLoading = true;
        this.eligibilityService.getDemoStatus().subscribe({
            next: (enabled) => {
                this.demoMode = enabled;
                this.statusLoading = false;
                if (enabled) this.loadEmploymentItems();
            },
            error: () => {
                this.demoMode = false;
                this.statusLoading = false;
            },
        });
    }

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

    /**
     * BaseItemهای وضعیت استخدام از base table خودِ AttributeDefinition خوانده
     * می‌شوند (هاردکد نیست) تا مقدار ارسالی دقیقاً با قرارداد شرط‌ها یکی باشد.
     */
    private loadEmploymentItems(): void {
        this.employmentLookupError = false;
        this.attributeDefinitionService
            .getAllAttributeDefinition()
            .subscribe({
                next: (res: any) => {
                    const list = Array.isArray(res?.data)
                        ? res.data
                        : Array.isArray(res)
                        ? res
                        : [];
                    const attr = list.find(
                        (a: any) => a?.code === 'EmploymentStatus'
                    );
                    const tableId = attr?.baseTableId;
                    if (!tableId) {
                        this.employmentLookupError = true;
                        return;
                    }
                    this.baseInfoItemService
                        .getAllBaseItemByBaseInfoId(+tableId)
                        .subscribe({
                            next: (items) =>
                                (this.employmentStatusItems =
                                    items as BaseItemModel[]),
                            error: () => (this.employmentLookupError = true),
                        });
                },
                error: () => (this.employmentLookupError = true),
            });
    }

    // --------------------------------------------------------------- submit

    submit(): void {
        if (this.submitting) return;
        if (this.baseForm.invalid) {
            this.baseForm.markAllAsTouched();
            this.activeIndex = this.stepPosition('base');
            return;
        }
        if (this.demoMode === true && this.demoForm.invalid) {
            this.demoForm.markAllAsTouched();
            this.activeIndex = this.stepPosition('demo');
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
                this.activeIndex = this.stepPosition('result');
            },
            error: (err) => {
                this.submitting = false;
                this.technicalError = this.toTechnicalError(err);
                this.activeIndex = this.stepPosition('result');
            },
        });
    }

    /** فقط فیلدهای پر شده ارسال می‌شوند (فیلدهای اختیاری خالی حذف می‌شوند). */
    private buildRequest(): EvaluateEligibilityRequest {
        const base = this.baseForm.getRawValue();
        const req = this.requestForm.getRawValue();

        const request: EvaluateEligibilityRequest = {
            personnelId: Number(base.personnelId),
            loanTypeId: Number(base.loanTypeId),
            evaluationDate: base.evaluationDate,
        };

        if (this.isPresent(req.requestedAmount))
            request.requestedAmount = Number(req.requestedAmount);
        if (this.isPresent(req.requestedDate))
            request.requestedDate = req.requestedDate;
        if (this.isPresent(req.paymentMethod))
            request.paymentMethod = Number(req.paymentMethod);
        if (this.isPresent(req.requestedRepaymentDuration))
            request.requestedRepaymentDuration = Number(
                req.requestedRepaymentDuration
            );

        if (this.demoMode === true) {
            const d = this.demoForm.getRawValue();
            const demoPersonnel: DemoPersonnelInput = {
                Age: Number(d.demoAge),
                Gender: d.demoGender,
                YearsOfService: Number(d.demoYearsOfService),
                HoghughSabet: Number(d.demoHoghughSabet),
                EmploymentStatus: Number(d.demoEmploymentStatus),
            };
            request.demoPersonnel = demoPersonnel;
        }

        return request;
    }

    isPresent(value: any): boolean {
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
        const id = this.baseForm?.value?.loanTypeId;
        if (!this.isPresent(id)) return '—';
        const item = this.loanTypes.find((i) => Number(i.id) === Number(id));
        return item?.name ?? String(id);
    }

    paymentMethodName(): string {
        const id = this.requestForm?.value?.paymentMethod;
        if (!this.isPresent(id)) return '—';
        const item = this.paymentMethods.find(
            (i) => Number(i.id) === Number(id)
        );
        return item?.name ?? String(id);
    }

    employmentStatusName(id: any): string {
        if (!this.isPresent(id)) return '—';
        const item = this.employmentStatusItems.find(
            (i) => Number(i.id) === Number(id)
        );
        return item?.name ?? `شناسه ${id}`;
    }

    get selectedEmploymentName(): string {
        return this.employmentStatusName(
            this.demoForm?.value?.demoEmploymentStatus
        );
    }

    formatAmount(): string {
        const value = this.requestForm?.value?.requestedAmount;
        if (!this.isPresent(value)) return '—';
        const num = Number(value);
        return isNaN(num) ? String(value) : num.toLocaleString('en-US');
    }

    formatDuration(): string {
        const value = this.requestForm?.value?.requestedRepaymentDuration;
        if (!this.isPresent(value)) return '—';
        return `${value} ماه`;
    }

    formatNumber(value: any): string {
        if (typeof value === 'number') return value.toLocaleString('en-US');
        return String(value);
    }

    // ------------------------------------------------- result presentation

    reasonTitle(reason: EligibilityReason): string {
        if (!reason || typeof reason !== 'object') return 'دلیل';
        const attr = this.attributeTitle(reason.attribute);
        if (reason.code === 'CONDITION_NOT_MET')
            return `شرط «${attr}» برقرار نیست`;
        if (reason.code && REASON_TITLES[reason.code])
            return REASON_TITLES[reason.code];
        if (attr && attr !== '—') return `شرط «${attr}» برآورده نشده است`;
        return reason.code || 'دلیل اعلام‌شده';
    }

    attributeTitle(attribute?: string): string {
        if (!attribute) return '—';
        return ATTRIBUTE_TITLES[attribute] ?? attribute;
    }

    reasonActual(reason: EligibilityReason): string {
        if (!reason || typeof reason !== 'object') return '—';
        return this.resolveValue(reason.attribute, reason.actual);
    }

    reasonExpectedLabel(reason: EligibilityReason): string {
        const op = reason?.operator;
        if (op && OPERATOR_EXPECTED_LABELS[op])
            return OPERATOR_EXPECTED_LABELS[op];
        return 'مقدار مورد انتظار';
    }

    reasonExpected(reason: EligibilityReason): string {
        if (!reason || typeof reason !== 'object') return '—';
        return this.resolveValue(reason.attribute, reason.expected);
    }

    private resolveValue(attribute: string | undefined, value: any): string {
        if (value === null || value === undefined || value === '') return '—';
        if (attribute === 'EmploymentStatus')
            return this.employmentStatusName(value);
        if (attribute === 'Gender')
            return value === 'MALE' ? 'مرد' : value === 'FEMALE' ? 'زن' : String(value);
        if (typeof value === 'boolean') return value ? 'بله' : 'خیر';
        if (typeof value === 'number') return this.formatNumber(value);
        return String(value);
    }

    sourceLabel(source?: string): string {
        if (source === 'FIXED_RULE') return 'قانون ثابت';
        if (source === 'CONDITION') return 'شرط پویا';
        return source ?? '—';
    }

    deferredTitle(check: string | EligibilityDeferredCheck): string {
        if (typeof check === 'string') return DEFERRED_TITLES[check] ?? check;
        if (!check) return '—';
        if (check.code && DEFERRED_TITLES[check.code])
            return DEFERRED_TITLES[check.code];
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

    get deferredCount(): number {
        return this.result?.deferredChecks?.length ?? 0;
    }

    private todayIso(): string {
        return new Date().toISOString().slice(0, 10);
    }
}

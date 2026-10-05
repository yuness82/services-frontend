/**
 * Contract of `POST {apiUrl}eligibility/evaluate`.
 *
 * - Success (HTTP 200): business evaluation → `EligibilityResult`
 *   (`eligible === false` with `reasons[]` is a BUSINESS rejection, not an error).
 * - Technical failure (HTTP 4xx/5xx): `ApiErrorBody` shape,
 *   machine readable field is `code` (see @interfaces/common/ApiError.interface.ts).
 *   A technical failure must NEVER be rendered as `eligible === false`.
 */
export interface EvaluateEligibilityRequest {
    /** شماره پرسنلی متقاضی (required) */
    personnelId: number;
    /** شناسه نوع وام از base-info «127» (required) */
    loanTypeId: number;
    /** تاریخ ارزیابی به صورت میلادی YYYY-MM-DD (required) */
    evaluationDate: string;
    /** مبلغ درخواستی (optional – در صورت خالی ارسال نمی‌شود) */
    requestedAmount?: number;
    /** تاریخ درخواست میلادی YYYY-MM-DD (optional) */
    requestedDate?: string;
    /** شناسه روش پرداخت از base-info «211» (optional) */
    paymentMethod?: number | string;
    /** مدت بازپرداخت به ماه (optional) */
    requestedRepaymentDuration?: number;
    /**
     * حالت آزمایشی (Demo Mode): اطلاعات دستی پرسنل که فقط زمانی توسط Backend
     * پذیرفته می‌شود که `ELIGIBILITY_DEMO_MODE=true` باشد؛ در غیر این صورت
     * Backend آن را نادیده می‌گیرد و رفتار واقعی (PERSONNEL_PROVIDER_NOT_REGISTERED)
     * پابرجاست.
     */
    demoPersonnel?: DemoPersonnelInput;
}

/**
 * اطلاعات پرسنل در «حالت آزمایشی» — دقیقاً همان قرارداد `PersonnelData`
 * سمت Backend (formula-engine/formula-context.providers.ts).
 * `EmploymentStatus` شناسه واقعی BaseItem است (عدد)، نه متن آزاد.
 */
export interface DemoPersonnelInput {
    Age: number;
    Gender: 'MALE' | 'FEMALE';
    YearsOfService: number;
    HoghughSabet: number;
    /** شناسه BaseItem واقعی (attribute «EmploymentStatus» از base table مربوطه) */
    EmploymentStatus: number;
}

/** یک دلیل رد شدن (یا اطلاعات شرط) در پاسخ موفق – اعضای غیرفعال ممکن است ارسال نشوند. */
export interface EligibilityReason {
    source?: string;
    code?: string;
    message?: string;
    attribute?: string;
    actual?: string | number | boolean | null;
    operator?: string;
    expected?: string | number | boolean | null;
    [key: string]: unknown;
}

/** بررسی‌هایی که در این ارزیابی انجام نشده و به بعد موکول شده‌اند. */
export interface EligibilityDeferredCheck {
    code?: string;
    dependency?: string;
    message?: string;
    [key: string]: unknown;
}

/** پاسخ موفق ارزیابی (HTTP 200). */
export interface EligibilityResult {
    eligible: boolean;
    reasons: EligibilityReason[];
    ruleId?: number | string | null;
    deferredChecks?: (string | EligibilityDeferredCheck)[];
    [key: string]: unknown;
}

/** پاسخ GET {apiUrl}eligibility/demo-status */
export interface EligibilityDemoStatus {
    demoMode: boolean;
}

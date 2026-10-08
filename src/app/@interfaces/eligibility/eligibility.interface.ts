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
}

/** یک دلیل رد شدن (یا اطلاعات شرط) در پاسخ موفق – اعضای غیرفعال ممکن است ارسال نشوند. */
export interface EligibilityReason {
    source?: string;
    code?: string;
    message?: string;
    attribute?: string;
    actual?: string | number | null;
    operator?: string;
    expected?: string | number | null;
    [key: string]: unknown;
}

/** بررسی‌هایی که در این ارزیابی انجام نشده و به بعد موکول شده‌اند. */
export interface EligibilityDeferredCheck {
    source?: string;
    code?: string;
    message?: string;
    [key: string]: unknown;
}

/** پاسخ موفق ارزیابی (HTTP 200). */
export interface EligibilityResult {
    evaluationStatus?: 'PASSED_REVIEWED_CHECKS' | 'PARTIAL' | 'REJECTED';
    eligible: boolean;
    reasons: EligibilityReason[];
    ruleId?: number | string | null;
    deferredChecks?: (string | EligibilityDeferredCheck)[];
    [key: string]: unknown;
}

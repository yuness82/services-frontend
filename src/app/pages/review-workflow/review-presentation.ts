import { ReviewCase, ReviewEvent } from './review.client';
import { formulaDifferences } from '../versioned-formulas/formula-version-presentation';
import { readableExpression, unitLabel } from '../versioned-formulas/formula-presentation';
import { POLICY_UI_CATALOG, policyNode, PolicyNode, PURPOSE_LABELS } from '../loan-policies/policy-value.component';
import { policyDiff } from '../loan-policies/policy.component';
export const REVIEW_LABELS: Record<string, string> = {
    DRAFT: 'پیش‌نویس فنی',
    SUBMITTED_FOR_REVIEW: 'در انتظار تخصیص بازبین',
    UNDER_REVIEW: 'در حال بازبینی فنی',
    CHANGES_REQUESTED: 'نیازمند اصلاح نویسنده',
    READY_FOR_AUTHORIZED_DECISION: 'بسته فنی آماده؛ تصمیم رسمی موجود نیست',
    WITHDRAWN: 'انصراف؛ سوابق محفوظ',
    create: 'ایجاد پرونده',
    submit: 'ارسال برای بازبینی فنی',
    assign: 'تخصیص بازبین',
    comment: 'نظر و یافته',
    'request-changes': 'درخواست اصلاح',
    return: 'بازگشت به نویسنده',
    resubmit: 'ارسال مجدد',
    withdraw: 'انصراف با حفظ سوابق',
    evidence: 'ثبت مرجع شاهد',
    golden: 'ثبت نمونه غیرمصوب',
    'compare-golden': 'مقایسه نمونه آزمایشی',
    readiness: 'ارزیابی آمادگی فنی',
    'prepare-decision': 'آماده‌سازی بسته فنی',
    ERROR: 'خطای ساختاری',
    WARNING: 'نیازمند توجه',
    APPROVAL_REQUIRED: 'نیازمند تصمیم صاحب اختیار',
    EXTERNAL_DEPENDENCY: 'وابسته به سرویس بیرونی',
    Q02: 'انتخاب نسخه و تاریخ اثر قانون (Q02)',
    Q05: 'تقویم و مدت بازپرداخت (Q05)',
    Q06: 'تخصیص بازپرداخت (Q06)',
    Q07: 'فرمول، دقت و گردکردن (Q07)',
    CENTRAL_IAM: 'قرارداد واقعی هویت و اختیار',
    VERIFIED_ORGANIZATIONAL_APPROVAL_CONTRACT: 'قرارداد تأیید سازمانی',
    APPROVED_GOLDEN_EXAMPLES: 'نمونه‌های مالی مصوب',
    VERIFIED_PRECISION_ROUNDING: 'دقت و گردکردن مصوب',
    regulation: 'بخشنامه و مقررات',
    'business-document': 'سند کسب‌وکار',
    'calculation-specification': 'مشخصات محاسبه',
    'golden-source': 'منشأ نمونه عددی',
    'formula-validation': 'اعتبارسنجی فرمول',
    'formula-simulation': 'آزمایش فرمول',
    'policy-validation': 'اعتبارسنجی قانون',
    comparison: 'مقایسه نسخه‌ها',
    impact: 'گزارش اثر تغییر',
    EXACT_MATCH: 'تطابق دقیق آزمایشی؛ غیرمصوب',
    MISMATCH: 'اختلاف با نتیجه مورد انتظار',
    UNIT_TYPE_MISMATCH: 'نوع یا واحد ناسازگار',
    BLOCKED: 'آزمایش مسدود',
    BLOCKED_POLICY_FINANCIAL_EXECUTION: 'اجرای مالی قانون در دسترس نیست',
    PRECISION_REFERENCE_MISSING: 'مرجع دقت موجود نیست',
    ROUNDING_REFERENCE_MISSING: 'مرجع گردکردن موجود نیست',
    PRECISION_AUTHORITY_UNVERIFIED: 'اعتبار مرجع دقت تأیید نشده',
    ROUNDING_AUTHORITY_UNVERIFIED: 'اعتبار مرجع گردکردن تأیید نشده',
    BANKING_EXAMPLE_APPROVAL_MISSING: 'نمونه بانکی مصوب موجود نیست',
};
export const reviewLabel = (s: string) => REVIEW_LABELS[s] ?? 'شرح این مورد در رابط ثبت نشده؛ جزئیات فنی را بررسی کنید';
export const parameterLabel = (k: string) =>
    POLICY_UI_CATALOG.fields.find((f) => f.key === k)?.label ??
    ({ expression: 'عبارت فرمول', definition: 'تعریف فرمول', result: 'نتیجه فرمول' } as Record<string, string>)[k] ??
    'پارامتر با شرح ناموجود';
export const caseTitle = (c: ReviewCase) =>
    c.target.type === 'formula'
        ? (PURPOSE_LABELS[c.sourceSnapshot?.definition?.purpose] ?? 'فرمول با هدف نامشخص')
        : 'قانون وام';
export const math = (s: any, variables: any[] = []) =>
    s?.definition ? readableExpression(s.definition.expression, variables) : 'عبارت فرمول در این شاهد موجود نیست';
/** Read-only formatting of actual field shapes; unknown data is retained in diagnostics. No money conversion. */
export function presentValue(value: unknown, node?: PolicyNode, depth = 0): string {
    if (value === undefined) return 'تعریف نشده';
    if (value === null) return 'تهی';
    if (depth > 8) return 'ساختار بلند؛ جزئیات فنی را ببینید';
    if (typeof value === 'boolean') return value ? 'بله' : 'خیر';
    if (Array.isArray(value))
        return value.length ? value.map((v) => presentValue(v, node?.item, depth + 1)).join('؛ ') : 'فهرست خالی';
    if (typeof value === 'object')
        return Object.entries(value as Record<string, unknown>)
            .map(
                ([k, v]) =>
                    `${node?.fields?.[k]?.label ?? ({ value: 'مقدار دقیق', unit: 'واحد', revision: 'بازبینی مرجع', id: 'مرجع ثبت‌شده' } as Record<string, string>)[k] ?? 'جزء با شرح ناموجود'}: ${presentValue(v, node?.fields?.[k], depth + 1)}`,
            )
            .join(' / ');
    if (typeof value === 'string' && /^[a-f0-9-]{36}$/i.test(value)) return 'مرجع نسخه‌دار؛شناسه در نمای فنی';
    const choice = node?.choices?.find((c) => c.value === value);
    return choice?.label ?? String(value);
}
export const policyValues = (s: any) =>
    Object.entries(s?.configuration ?? {}).map(([key, value]) => {
        const field = POLICY_UI_CATALOG.fields.find((f) => f.key === key);
        return {
            key,
            label: parameterLabel(key),
            value: presentValue(value, field ? policyNode(field.shape) : undefined),
            requirement: field?.requirement,
        };
    });
export function reviewDifferences(before: any, after: any, type: string) {
    if (type === 'formula')
        return formulaDifferences(before?.definition ?? {}, after?.definition ?? {}).map((d) => ({
            ...d,
            before: readableDiff(d.before),
            after: readableDiff(d.after),
        }));
    const a = before?.configuration ?? {},
        b = after?.configuration ?? {};
    const out = policyDiff(a, b).map(({ key }) => {
        const f = POLICY_UI_CATALOG.fields.find((f) => f.key === key),
            node = f ? policyNode(f.shape) : undefined;
        return {
            path: key,
            label: parameterLabel(key),
            before: presentValue(a[key], node),
            after: presentValue(b[key], node),
            unsupported: !f,
        };
    });
    for (const key of ['effectiveFrom', 'effectiveTo'])
        if (before?.[key] !== after?.[key])
            out.push({
                path: key,
                label: key === 'effectiveFrom' ? 'شروع اعتبار' : 'پایان اعتبار',
                before: presentValue(before?.[key]),
                after: presentValue(after?.[key]),
                unsupported: false,
            });
    return out;
}
function readableDiff(v: string) {
    return (
        PURPOSE_LABELS[v] ??
        (
            {
                literal: 'مقدار ثابت',
                variable: 'متغیر',
                formula: 'مرجع نسخه',
                binary: 'عملگر دوطرفه',
                function: 'تابع',
                if: 'شرط',
            } as Record<string, string>
        )[v] ??
        unitLabel(v)
    );
}
export const currentEvidence = (e: ReviewEvent, c: ReviewCase) =>
    e.result.generation === c.generation && e.result.contentFingerprint === c.contentFingerprint;

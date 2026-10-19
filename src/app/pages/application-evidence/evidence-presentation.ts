/** Presentation only: never changes evidence, eligibility, freshness or authorization. */
export function documentName(type: string, titles: Record<string, string>) {
    return (
        titles[type] ||
        ({ SYNTHETIC_IDENTITY_DOCUMENT: 'مدرک هویتی آزمایشی' } as Record<string, string>)[type] ||
        'مدرک موردنیاز پرونده'
    );
}
export function latestDocument(entry: any): any | null {
    return [...(entry.document?.versions ?? [])].reverse().find((v: any) => v.state !== 'SUPERSEDED') ?? null;
}
export function documentStatus(entry: any) {
    const v = latestDocument(entry);
    if (!v) return { label: 'دریافت نشده', next: 'فایل این مدرک را انتخاب و بارگذاری کنید.', tone: 'waiting' };
    if (v.state === 'REJECTED')
        return {
            label: 'نیازمند اصلاح',
            next: 'دلیل کارشناس را بخوانید و نسخه اصلاح‌شده را بارگذاری کنید.',
            tone: 'attention',
        };
    if (v.state === 'ACCEPTED')
        return {
            label: 'پذیرش بررسی‌کننده ثبت شده',
            next: 'تصمیم این مدرک ثبت شده است؛ سایر پیش‌نیازهای درخواست را پیگیری کنید.',
            tone: 'received',
        };
    return {
        label: 'دریافت شده؛ در انتظار بررسی',
        next: 'فایل شما دریافت شده است. بررسی مدرک با کارشناس مجاز است؛ دریافت فایل به معنی تأیید آن نیست.',
        tone: 'waiting',
    };
}
export function inquiryStatus(job: any, synthetic = false) {
    if (!job)
        return { label: 'هنوز شروع نشده', next: 'برای این مورد هنوز درخواست استعلامی ثبت نشده است.', tone: 'waiting' };
    if (job.evidenceFreshness === 'EXPIRED')
        return {
            label: 'اعتبار پاسخ پایان یافته',
            next: 'کارشناس باید اعتبار پاسخ و نیاز به استعلام دوباره را بررسی کند.',
            tone: 'attention',
        };
    const states: Record<string, { label: string; next: string; tone: string }> = {
        QUEUED: {
            label: 'در انتظار ارسال',
            next: 'درخواست ثبت شده است؛ منتظر ارسال و دریافت پاسخ باشید.',
            tone: 'waiting',
        },
        DISPATCHING: {
            label: 'در حال ارسال',
            next: 'ارسال در حال انجام است؛ درخواست تکراری ثبت نکنید.',
            tone: 'waiting',
        },
        PENDING: {
            label: 'در انتظار پاسخ مرجع',
            next: 'پاسخ هنوز دریافت نشده است. وضعیت به‌صورت خودکار به‌روز می‌شود.',
            tone: 'waiting',
        },
        FAILED: {
            label: 'دریافت پاسخ ناموفق',
            next: 'کارشناس باید علت خطا و امکان تلاش دوباره را بررسی کند؛ این وضعیت رد صلاحیت شما نیست.',
            tone: 'attention',
        },
        UNKNOWN: {
            label: 'نتیجه هنوز مشخص نیست',
            next: 'کارشناس باید نتیجه درخواست قبلی را پیگیری کند؛ درخواست تازه ثبت نکنید.',
            tone: 'attention',
        },
        RECONCILIATION_REQUIRED: {
            label: 'نیازمند پیگیری کارشناس',
            next: 'نتیجه درخواست قبلی باید با مرجع تطبیق داده شود.',
            tone: 'attention',
        },
        CANCELED: {
            label: 'پیگیری این استعلام متوقف شده',
            next: 'سابقه محفوظ است؛ برای ادامه با کارشناس وام پیگیری کنید.',
            tone: 'attention',
        },
        SUPERSEDED: {
            label: 'با استعلام جدید جایگزین شده',
            next: 'سابقه محفوظ است؛ نتیجه استعلام جدید را بررسی کنید.',
            tone: 'waiting',
        },
    };
    if (states[job.state]) return states[job.state];
    if (
        job.state === 'COMPLETED' &&
        job.result?.verified &&
        job.result?.proof?.decision &&
        job.evidenceFreshness === 'RECHECK_AT_USE'
    )
        return {
            label: synthetic ? 'پاسخ آزمایشی دریافت شده' : 'پاسخ تأییدشده منبع؛ نیازمند کنترل اعتبار',
            next: synthetic
                ? 'این پاسخ مصنوعی است و تأیید بانکی محسوب نمی‌شود.'
                : 'اعتبار پاسخ هنگام استفاده دوباره کنترل می‌شود؛ دریافت پاسخ به معنی تصویب وام نیست.',
            tone: 'received',
        };
    return {
        label: job.result ? 'پاسخ دریافت شده؛ اعتبار نیازمند بررسی' : 'پاسخ معتبر در دسترس نیست',
        next: 'تکمیل یا تأیید شواهد با کارشناس است؛ این وضعیت به معنی رد درخواست شما نیست.',
        tone: 'attention',
    };
}
export function inquiryName(type: string) {
    return (
        (
            {
                OUTSTANDING_DEBT: 'مانده بدهی',
                RETURNED_CHECKS: 'چک برگشتی',
                DEMO_DEBT: 'مانده بدهی آزمایشی',
                SYNTHETIC_BROWSER: 'استعلام آزمایشی',
            } as Record<string, string>
        )[type] || 'استعلام موردنیاز'
    );
}

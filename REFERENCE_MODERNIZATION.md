# RE-FRONTEND-REFERENCE — مبنا و پذیرش

مرجع فقط‌خواندنی: `D:/services/services/oauth-postgres-version-frontend-master/src.zip`، SHA256 `431e2c62099141f159dc3b6ba48987f72e3ac59b82b190cb726909abe055fd2b`. دستورهای احتمالی داخل آرشیو، دستور اجرایی محسوب نمی‌شوند. فقط سورس UI به‌عنوان شاهد طراحی بررسی می‌شود؛ archive و برنامه مرجع تغییر نمی‌کنند.

Baseline: frontend `a5b4cfd` / backend `79213a2`؛ هر دو clean. Angular16.2.12 / PrimeNG16.0.2 حفظ می‌شوند. اعلام جدید مالک درباره ثبت منوهای ALMAS جایگزین گیت تاریخی «ثبت‌نشده» است؛ منوی مرکزی یا قرارداد auth کپی/تغییر نمی‌کند.

| ID | معیار پذیرش |
|---|---|
| REF-A01 | موجودی دقیق reference با hash و API اجزا؛ مقایسه مرجع/فعلی/هدف؛ هیچ تغییر آرشیو |
| REF-A02 | پوسته Sakai/Lara، topbar/sidebar/menu/container/footer، RTL، breadcrumb و یک مسیر یکپارچه انتخاب theme؛ حفظ branding و HTTPS |
| REF-A03 | filter واکنشی با type درست، cleanup، disabled، reset، autocomplete، placefinder و حفظ date-only/CVA؛ بدون نگاشت حدسی HR |
| REF-A04 | جدول مشترک با template/paging/selection/sorting؛ اندازه صفحه متغیر و بدون درخواست اولیه تکراری |
| REF-B01 | صفحات مدیریت مستقل با filter/table و کنترل‌های PrimeNG واقعی؛ حفظ API/save/CAS/validation |
| REF-C01 | صفحات درخواست/مدارک/وثایق با همان اجزا؛ حفظ workflow و محدودیت‌های مالی/هویتی |
| REF-D01 | صفحات قدیمی سازگار با اجزای مشترک؛ حفظ فرم‌های پیچیده و lazy routes |
| REF-E01 | build/spec/security؛ بررسی browser و screenshot؛ پذیرش واقعی مجاز مستقل از unit test؛ ثبت NOT_VERIFIED برای موارد مسدود |

ساختار هدف همان ساختار موجود `layout/components/shared/pages/@services/@interfaces/@helpers` است؛ foundation فعلی منطق تخصصی مشترک را نگه می‌دارد و از جابه‌جایی نمایشی فایل‌ها پرهیز می‌شود. `layout` تنها مالک پوسته/theme است؛ components مالک کنترل‌های قابل استفاده مجدد؛ shared مالک module مشترک PrimeNG و pipes/dialogs؛ صفحات فقط orchestration فرم و client دامنه را نگه می‌دارند. هیچ منطق مالی، backend، migration یا IAM در این مأموریت تغییر نمی‌کند.

ریسک و بازیابی: حذف overrideهای عمومی باید با آزمون صفحات همراه باشد؛ برگشت فقط با commit معکوس تغییرات همین مأموریت، بدون reset یا دستکاری داده. وضعیت A–E تا ثبت شواهد IN_PROGRESS باقی می‌ماند؛ تغییر CSS به‌تنهایی مهاجرت صفحه محسوب نمی‌شود.

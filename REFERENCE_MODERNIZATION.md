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

## مقایسه معماری و تصمیم اجرایی

| حوزه | مرجع اصلی | قبل از این مأموریت | ساختار تثبیت‌شده |
|---|---|---|---|
| پوسته | Sakai layout/topbar/sidebar/menu و LayoutService | همان پایه همراه overrideهای مستقل enterprise و دو مسیر theme | حفظ همان فایل‌ها؛ حذف override پوسته، انتخاب theme مشترک، breadcrumb واقعی PrimeNG |
| کنترل‌های سازمانی | components/dynamic-filter،table و finderهای CVA | اجزای اصلی موجود؛ بیشتر جدول‌های قدیمی مستقیم p-table | همان selectorها و moduleها؛ API افزوده برای template/selection/lazy، بدون چارچوب موازی |
| صفحات | pages به تفکیک feature/lazy module | ترکیب moduleهای قدیمی و standaloneهای دامنه | حفظ هر دو، اضافه‌شدن ReferenceUiModule صرفاً برای UI؛ هیچ انتقال نمایشی یا وابستگی چرخه‌ای جدید |
| خدمات و قراردادها | @services/@interfaces/@helpers/shared | clientهای تخصصی و foundation مالی/خطا | حفظ client و DTO دامنه؛ هیچ کپی از IAM، شناسه سیستم، logo یا سرویس HR برنامه مرجع |
| فرم تخصصی | Reactive Forms،PrimeNG،تاریخ شمسی/CVA | اعتبارسنجی و workflowهای مصوب موجود | اصلاح کنترل مشترک و انتخابگرهای کاتالوگ؛ قرارداد مالی و تاریخ API بدون تغییر |

## شواهد مرجع و اجزای بازیابی‌شده

`REFERENCE_SOURCE_INVENTORY.json` موجودی اولیه ۲۷۰ فایل حوزه‌های خواسته‌شده با hash، selector، imports و ورودی/خروجی‌های TypeScript است؛ hashهای current در آن مربوط به شروع بررسی‌اند. بررسی عمیق شامل `src/app/layout/app.layout.component.html`، `layout/app.layout.module.ts`، `layout/service/app.layout.service.ts`، منو/topbar/sidebar، `components/dynamic-filter/{dynamic-filter.component.ts,dynamic-filter.component.html,dynamic-filter.module.ts,form.type.ts}`، `components/table/{dynamic-table.component.ts,dynamic-table.component.html,dynamic-table.module.ts}` و پیاده‌سازی/NgModule اجزای persian-date-picker، personal-finder، place-finder و file-manager است. shared،@helpers،@interfaces،@services و layout/styles/theme نیز با سورس موجود مقایسه شدند؛ فهرست دقیق نام فایل‌ها در JSON قرار دارد.

اجزای موجود بازیابی/اصلاح شدند، نه بازنویسی موازی: filter با cleanup، output رکوردی، disabled واکنشی، autocomplete متصل و شناسه label یکتا؛ place-finder با module موجود؛ table با صفحه‌بندی متغیر، templateهای قدیمی و injector واقعی Table/TableService برای sort/selection. PersianDatePicker و finderهای HR و FileManager نیازمند خدمات اصلی باقی ماندند؛ هیچ بسته یا قرارداد HR ناشناخته‌ای وارد نشد. تاریخ date-only و CVA این اجزا تغییر نکرد.

## صفحات و حدود تکمیل

فهرست دقیق فایل‌های تغییرکرده و شواهد selectorها در `REFERENCE_IMPLEMENTATION_EVIDENCE.json` است. جدول مشترک در اطلاعات پایه، تعاریف ویژگی، فرمول/متغیر/گروه متغیر، قوانین، تنظیمات، دوره اقساط، اقساط، پرداخت‌ها، درخواست‌ها، اطلاعات وام، عدم پرداخت، مجوزها، سرفصل‌های حسابداری، گزارش و ماشین‌حساب جایگزین جدول مستقیم شد. قالب سلول‌ها، انتخاب، raw lazy event و کنترل‌های موجود حفظ شدند؛ صفحه‌هایی که خودشان بارگذاری اولیه دارند lazyLoadOnInit=false دارند. انتخابگرهای کاتالوگ اکنون p-dropdown هستند؛ قفل metadata/CAS/وابستگی قانون حفظ شد. نسخه‌های سیاست، پیش‌نویس‌ها و کارتابل از filter مشترک استفاده می‌کنند؛ فیلتر کارتابل صریحاً فقط روی صفحه دریافتی است و جستجوی سرور یا HR جعل نمی‌کند. catalog/review/collateral از یکپارچه‌سازی قبلی همین اجزا استفاده می‌کنند.

Dashboard، فرم درخواست جدید، ارزیابی، مدارک/استعلام‌ها، جریان درخواست و وثایق با directiveهای واقعی PrimeNG و module مشترک تطبیق داده شدند؛ این تغییر به معنی تکمیل همه فرم‌های پیچیده نیست. عملیات ذخیره، idempotency، بازیابی نتیجه نامعلوم و محدودیت‌های مالی بازنویسی نشدند.

| گام | وضعیت واقعی |
|---|---|
| A | پیاده‌سازی و build کنترل‌های مشترک/پوسته انجام شد؛ تأیید بصری پوسته همراه نشست ALMAS هنوز NOT_VERIFIED |
| B | جدول‌ها و فیلترهای مدیریت، تمام انتخابگرهای بررسی فنی و editorهای بازگشتی سیاست/فرمول تطبیق یافتند؛ پذیرش مجاز واقعی باقی است |
| C | جدول‌ها، فیلتر پیش‌نویس/کارتابل و انتخابگرهای درخواست/ضامن/مدارک/وثایق منتقل شدند؛ workflowهای HR-dependent با قرارداد نامشخص BLOCKED باقی‌اند |
| D | جدول‌های فهرست سازگار و کنترل‌های معمول فرم‌ها منتقل شدند؛ querybuilder غیرمتصل تغییر نکرد؛ عملیات مالی قدیمی پذیرش واقعی نشده‌اند |
| E | build و آزمون‌ها ثبت شده‌اند؛ پذیرش مجاز سرور، تمام مسیرها، dark/mobile/keyboard پوسته و screenshot صفحات داخلی BLOCKED/NOT_VERIFIED |

## بررسی مرورگر، منو و محدودیت خارجی

نشانی اصلی HTTPS4214 در مرورگر فایل‌های Angular را بارگذاری کرد، اما شروع ورود مرکزی با Network Error متوقف شد. نمایش‌ندادن fallback ناشی از نبود CommonModule در محدوده AppComponent بود؛ اصلاح شد و پیام فارسی و دکمه تلاش مجدد واقعاً در مسیر اصلی مشاهده و تصویر آن ثبت شد. خطای شبکه ورود هنوز باقی است. auth/guard/route/TLS تغییر نکردند. مسیر توسعه موجود `/#/development/application-drafts` خودِ MyDrafts با client واقعی را نمایش داد: loading، رد درخواست، بازشدن dropdown، انتخاب archived، search و reset مشاهده شدند. داده‌ای جایگزین نشد و این بررسی معادل ورود یا پذیرش production نیست. تصاویر دسکتاپ/موبایل در `docs/reference-evidence/` همین صفحه با پاسخ رد درخواست‌اند؛ تصویر sign-in-unavailable مانع مسیر اصلی را نشان می‌دهد. screenshot هیچ صفحه مالی مجاز ادعا نمی‌شود. کنتراست header در بررسی زنده اصلاح شد.

همه routeها و URLها حفظ شدند. `ALMAS_MENU_MANIFEST.md` و `ALMAS_MENU_ENTRIES.json` فهرست کامل قبلی‌اند؛ اعلام جدید مالک درباره ثبت منوها بر وضعیت تاریخی آن‌ها مقدم است. نیازی به ثبت دوباره یا URL جدید ایجاد نشد و ALMAS خوانده/تغییر داده نشد.

HR از commit واقعی `0886923af4072dc270888839199818671f5cfd49` و `HR_API_CONTRACTS.md` بک‌اند تبعیت می‌کند: ۶۲ GET گزارش خودِ کاربر و یک GET عکس، بدون قرارداد معتبر نگاشت ذی‌نفع/منطقه. هیچ اتصال حدسی personnel finder یا داده آزمایشی در runtime اضافه نشد. بک‌اند در این مأموریت تغییر نکرد. صفحات مدیریت مستقل از HR ماندند.

آرشیو،وابستگی‌ها،تنظیم HTTPS،Redis،routeها،backend و migrationها بدون تغییرند. این مأموریت کامل اعلام نمی‌شود؛ فهرست باقی‌مانده بالا و پذیرش واقعی برای اتمام لازم است.

## نتیجه آخرین بررسی و commitها

۳۱۸ آزمون Angular/Chrome موفق، ۱۲ آزمون محافظ artifact عمومی موفق، TypeScript spec موفق، build تولیدی با hash `4658670320ad2a3c` موفق و اسکن ۳۴۴ فایل dist موفق است. هشدارهای CommonJS و اندازه styleهای موجود باقی‌اند. diff-check تغییرات آخر موفق است؛ unit/HTTP-test جایگزین پذیرش مجاز واقعی نیست. در این مأموریت ۶۷ فایل صفحه تغییر کرده‌اند؛ ۲۵ فایل سورس صفحه دارای filter مشترک و ۳۱ فایل دارای table مشترک هستند (شمارش فایل، نه تعداد route). تنها table مستقیم باقی‌مانده در pages، querybuilder غیرمتصل است.

در ادامه همان گام‌های B/C، ۳۹ انتخابگر تخصصی/بازگشتی و inline و هشت checkbox به PrimeNG منتقل شدند. شرط‌های fieldset به disabled صریح CVA منتقل و شناسه نسخه/ضامن، مبلغ دقیق، تاریخ date-only و boolean false حفظ شدند. آزمون جدید، انتخاب واقعی گزینه ضامن و ارسال همان reference، انتخاب false در editor بازگشتی و قفل selector هنگام loading را بررسی می‌کند. نبود فهرست ارزیاب/تعرفه در پاسخ، گزینه ساختگی ایجاد نمی‌کند و دیگر باعث خطای map نمی‌شود.

ممیزی سورس همه templateهای pages و templateهای inline هیچ select/checkbox بومی یا input/textarea/button معمولیِ فاقد کنترل/directive PrimeNG پیدا نکرد. ورودی فایل با قرارداد uploader موجود، ورودی مخفی و عناصر معنایی link/details عمداً از این ادعا مستثنا هستند. FileManager مرجع بدون تطبیق قرارداد ذخیره‌سازی/مجوز به uploader واقعی قرض داده نشد. تطبیق کنترل‌ها و آزمون‌ها به معنی آماده‌بودن مالی قابلیت‌های نیمه‌کاره قبلی نیست.

- `9d66a05`: موجودی مرجع، پوسته، theme و قرارداد اجزای مشترک.
- `fb60174`: بازنشانی پیش‌فرض، وضعیت جدول، کنتراست و پیام NavigationError.
- `ca3d42f`: اطلاعات پایه، کاتالوگ، سیاست، قانون، تنظیمات، فرمول و بررسی فنی.
- `099edd1`: پیش‌نویس/کارتابل، فرم‌های درخواست/مدارک/وثایق و جدول‌های قدیمی.
- `9263cc1`: گزارش و تصاویر checkpoint اول.
- `9f0ca3d`: رفع scope ریشه و تأیید نمایش پیام NavigationError.
- `0f25a41`: انتخابگرها/checkboxها و editorهای تخصصی با حفظ قفل، نوع مقدار و شناسه نسخه.

گزارش و تصاویر در commit مستندات بعدی ثبت می‌شوند؛ root checkpointها خارج از هر دو مخزن Git هستند. تصمیم اجرایی: معماری موجود مطابق مرجع حفظ و تدریجی اصلاح شود، بدون انتقال نمایش‌محور فایل‌ها. مجوز این تغییر UI از درخواست صریح جدید مالک است؛ هیچ تصمیم مالی یا تصویب آماده‌بودن تولید از آن استنباط نمی‌شود.

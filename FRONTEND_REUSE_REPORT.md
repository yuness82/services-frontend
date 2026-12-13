# بازاستفاده از قالب اصلی Sakai و HR — ۲۰۲۶-۱۰-۲۷

وضعیت مأموریت: **IN_PROGRESS**؛ پیاده‌سازی برش مشترک تأیید فنی دارد، پذیرش یکپارچه با هویت و مجوز واقعی **BLOCKED** است. دستور جدید مالک الزام PrimeNG18 را لغو می‌کند؛ مرزهای مالی و منع تغییر ALMAS/TLS/Redis/migration پابرجاست.

## مبنا و معیارها

Frontend baseline `65dce02`؛ Backend baseline `0886923`؛ هر دو در شروع clean بودند. اسناد checkpoint قبلی چهار تغییر محلی را ذکر می‌کردند، اما در وضعیت Git این نوبت تغییری وجود نداشت؛ هیچ reset یا بازیابی آن تغییرات انجام نشد. اسناد ریشه خارج هر دو مخزن‌اند.

FR-AC01: Angular/PrimeNG سازگار حفظ شوند؛ FR-AC02: سورس و تاریخچه اجزای اصلی بررسی شوند؛ FR-AC03: منوی مبتنی بر route واقعی زود تحویل شود؛ FR-AC04: جدول و فیلتر اصلی در صفحات واقعی با رفتار client موجود استفاده شوند؛ FR-AC05: paging/false/reset/ذخیره/تعارض/خطا و مجوز fail-closed حفظ شوند؛ FR-AC06: build، آزمون مرورگر و اسکن artifact؛ FR-AC07: پذیرش مجاز با backend واقعی، در صورت نبود نشست/قرارداد صریحاً NOT_VERIFIED.

## نسخه و قالب

- نام package اصلی `sakai-ng`، نسخه قالب `16.0.0`؛ Angular نصب‌شده `16.2.12`، PrimeNG نصب‌شده `16.0.2`. package و lockfile بدون تغییر؛ مهاجرت نسخه انجام نشد.
- AppLayout، sidebar/topbar، LayoutService، منوی ALMAS، تم‌های موجود `lara-light-indigo`/`lara-dark-indigo`، فونت `iransans` و RTL حفظ شدند.
- CSS عمومی جدول‌های HTML اکنون جدول PrimeNG را هدف نمی‌گیرد؛ تبدیل موبایل به display:block نباید ساختار p-table را تخریب کند. استایل native input/button نیز بر کنترل‌های PrimeNG تحمیل نمی‌شود. بررسی دستی تمام عرض‌ها/حالت‌ها هنوز NOT_VERIFIED است.

## اجزای اصلی کشف‌شده و قرارداد واقعی

تاریخچه `aja-dynamic-table` و `aja-dynamic-filter` به کامیت اولیه `62059db` می‌رسد. `SHARED_COMPONENT_AUDIT.json` همه اجزای واقعی پوشه components را با decorators، constructor، importها، moduleهای هم‌مسیر و محل مصرف استخراج می‌کند؛ یافته‌های منتخب:

| جزء | قرارداد و وابستگی | اقدام |
|---|---|---|
| aja-dynamic-table | tableData/cols/total؛ loading/selectionMode؛ row select/unselect/double click/pageChange؛ QueryParamHelper و Router/ActivatedRoute؛ PrimeNG TableModule | بازاستفاده، بدون جایگزین؛ افزودن rowTemplate/caption و حالت paging خارجی به‌صورت additive؛ اصلاح محاسبه صفحه برای ۱۰/۲۰/۳۰/۵۰ و رد رویداد نامعتبر |
| aja-dynamic-filter | formOptions از IFormStructure؛ defaultValue/selectOptions/validators؛ onFilterForm/onFormValueChange/onFormReset؛ FormBuilder/ReactiveForms؛ Panel/Dropdown/InputText/Mask/Number/MultiSelect و finderهای قدیمی | بازاستفاده؛ false حفظ می‌شود؛ submit/reset هنگام busy مسدود؛ پاکسازی subscription و label قابل دسترسی؛ API خروجی با مقدار واقعی فرم منطبق شد |
| aja-persian-date-picker | ControlValueAccessor؛ disabled/justMonth/dateMin/dateMax و onDateSelect؛ FormBuilder/MessageService و module موجود | مسیرهای تاریخ فعلی حفظ شدند؛ قرارداد ISO date-only و قواعد مالی تغییر نکرد |
| aja-personal-finder | personalType/disabled/value/componentTitle؛ onPersonalSelect؛ DialogService و سرویس قدیمی جستجوی personnel/volunteer | موجود است؛ با API self-only جدید HR معادل فرض نشد؛ اتصال آزاد به پرونده‌ها انجام نشد |
| aja-applicant-finder / aja-organ-finder | فرم و DynamicDialog/درخت سازمانی و سرویس‌های اصلی؛ جزئیات دقیق در JSON | حفظ شدند؛ حق دسترسی سازمانی یا قرارداد HR جدید از نام آن‌ها استنتاج نشد |

در قرارداد قدیمی filter، `submitAfterReset` و `isNeedToFill` مصرف اجرایی نداشتند؛ رفتار جدیدی برای آن‌ها حدس زده نشد. حالت paging خارجی عمداً total کل پایگاه داده را جعل نمی‌کند؛ page/hasMore سرور و دکمه‌های قبلی حفظ‌اند.

## محل یکپارچه‌سازی

| صفحه واقعی | مسیر | table | filter |
|---|---|---|---|
| گروه‌ها و انواع وام | /loan/configuration/loan-groups و /loan/configuration/loan-types | اصلی | اصلی؛ جستجوی سرور و reset |
| نسخه‌های قوانین وام | /loan/configuration/loan-policies | اصلی | فیلتر وابسته نوع وام قبلی حفظ شد |
| فرمول‌های نسخه‌دار | /loan/configuration/formula-definitions | اصلی | فهرست حداکثر ۱۰۰ نسخه؛ جستجوی سراسری جعل نشد |
| بررسی فنی | /loan/configuration/review-cases | اصلی | اصلی؛ فقط صفحه دریافت‌شده |
| پیش‌نویس‌های من | /loan/applications/drafts | اصلی | رفتار فیلتر قبلی حفظ شد |
| کارتابل کارشناس | /loan/applications با نمای administrator | اصلی | فیلترهای سازمانی قبلی حفظ شدند |
| وثایق | /loan/applications/collateral | اصلی در انتخاب درخواست | اصلی؛ جستجوی همین صفحه |

بخش‌های قدیمی loan-rule-engine، basic-info، formula-management، loan-info و صفحات سازگار دیگر از پیش مصرف‌کننده اجزای اصلی‌اند؛ حذف یا بازسازی نشدند. استفاده از آن‌ها به معنای تأیید قواعد مالی قدیمی نیست. در صفحات جدید عملیات create/edit/save/history/recovery و CAS/idempotency موجود حفظ شدند؛ تصمیم رسمی، انتشار و امور مالی فعال نشدند.

## منو و HR

فهرست مستقل زودهنگام: `ALMAS_MENU_MANIFEST.md` و `ALMAS_MENU_ENTRIES.json`، کامیت `24b9007`. ۲۳۳ route متصل، ۱۲۲ occurrence صفحه (۱۱۴ الگوی URL یکتا)، ۳۰۳ declaration و ۳۴ فایل route غیرمتصل. تکرارهای قدیمی پارامتردار occurrence مجزا دارند؛ ثبت جداگانه نشوند. URLهای طراحی تاریخی، demo، development، callback و wildcard مبنای ثبت نیستند. ثبت موجود در مرکز با نشست زنده بررسی نشده؛ شناسه‌های مرکزی ساخته نشده‌اند.

کامیت HR مالک `0886923af4072dc270888839199818671f5cfd49` با پیام واقعی `add-HR`؛ ۹ فایل، ۶۲ GET گزارش self و یک GET عکس. قرارداد کامل و فایل‌های تغییرکرده در backend `HR_API_CONTRACTS.md/json` است. هیچ DTO پاسخ یا نگاشت قابل اتکای employee/region/manager/beneficiary-share در کامیت نیست؛ داده opaque نمی‌تواند پیش‌نیازهای وام را خودکار رفع کند. adapter موجود برای شناسه نامعتبر، خطای بالادستی، عکس غیرخودی و لاگ داده پرسنلی اصلاح شده؛ TLS/Redis و روش credential موجود دست‌نخورده‌اند.

## شواهد و باقی‌مانده

نتایج دقیق در `FRONTEND_REUSE_VERIFICATION.json` ثبت می‌شوند. آزمون‌های Angular با Chrome واقعی از HTTP testing boundary استفاده می‌کنند؛ این‌ها E2E با نشست واقعی ALMAS نیستند. بررسی HTTP عادی با اعتبارسنجی certificate، health=200 و frontend HTML=200؛ همه ۶۸ endpoint بدون token=401. مسیرهای HR با داده فرد واقعی فراخوانی نشدند. IAB به ERR_CERT_AUTHORITY_INVALID رسید؛ گواهی/اعتماد/پیکربندی تغییر نکرد و هشدار دور زده نشد.

باقی‌مانده: پذیرش read/create/edit/filter/page/history/recovery با منو/مجوز واقعی؛ مشاهده و نگاشت مدل HR بی‌نام و نسخه‌دار؛ اختیار منطقه/مدیر/متقاضی؛ بررسی دستی موبایل، تم و keyboard تمام صفحات. کل frontend یا جریان HR به DONE ارتقا نیافته است. اصلاح بیشتر صفحات خارج این برش، مانند همه editorهای قدیمی و کنترل‌های native باقی‌مانده، همچنان IN_PROGRESS است.

Recovery: بازگرداندن صرفاً تغییرات کامیت‌های این مأموریت به‌صورت commit معکوس پس از بررسی؛ بدون reset، migration یا بازنویسی داده. هیچ deployment یا push انجام نشده است.

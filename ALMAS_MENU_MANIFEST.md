# فهرست ثبت منوهای ALMAS — systemId 21

> به‌روزرسانی RE-FRONTEND-REFERENCE: مالک اعلام کرده منوها را دستی ثبت کرده است. جدول اقدام زیر شاهد تاریخی checkpoint قبلی است و درخواست ثبت دوباره نیست. در بازسازی مرجع هیچ URL تغییر نکرده و ثبت منوی جدید لازم نشده است. وضعیت واقعی مجوزها و تخصیص حساب از ALMAS زنده بررسی نشده است.

منبع: تمام تعریف‌های واقعی route با تحلیل TypeScript و پیمایش moduleهای متصل به AppRoutingModule. مسیرهای طراحی قدیمیِ menu-page-catalog مبنای این خروجی نیستند. فایل JSON شامل همه declarationها، redirectها، containerها و فایل‌های غیرمتصل (از جمله دموی Sakai) است. هیچ فراخوانی یا تغییری در ALMAS انجام نشده است.

## اقدام زودهنگام مالک

پنج مسیر زیر طبق شواهد checkpoint قبلی ثبت نشده‌اند/تأیید نشده‌اند. عنوان و parent پیشنهادی‌اند؛ resourceId و resourceCode فقط توسط مالک در ALMAS تعیین شوند. عضویت نقش و مجوز عملیات نیز مالک‌مدیریت است. ثبت منو به معنی آمادگی بهره‌برداری مالی نیست.

| عنوان | URL دقیق | parent | اقدام |
|---|---|---|---|
| وام / پیکربندی وام / بررسی فنی نسخه‌ها | `/loan/configuration/review-cases` | پیکربندی وام | ثبت دستی/بررسی تخصیص حساب |
| وام / پیکربندی وام / فرمول‌های نسخه‌دار | `/loan/configuration/formula-definitions` | پیکربندی وام | ثبت دستی/بررسی تخصیص حساب |
| وام / پیکربندی وام / نسخه‌های قانون وام | `/loan/configuration/loan-policies` | پیکربندی وام | ثبت دستی/بررسی تخصیص حساب |
| وام / پیکربندی وام / گروه‌های وام | `/loan/configuration/loan-groups` | پیکربندی وام | ثبت دستی/بررسی تخصیص حساب |
| وام / پیکربندی وام / انواع وام | `/loan/configuration/loan-types` | پیکربندی وام | ثبت دستی/بررسی تخصیص حساب |

## اتصال واقعی و مجوز

Frontend در production منو را از oauth/client/system/menu می‌گیرد؛ label←title، routerLink←link، resourceId و resourceCode از پاسخ مرکزی. developmentNavigation جایگزین production نیست. Backend برای مدیریت جدید link را دقیقاً تطبیق می‌دهد؛ بدون یک resourceCode یکتا و permission امضاشده resourceCode:action درخواست رد می‌شود. AuthGuard مرورگر صرفاً حضور token را بررسی می‌کند و اثبات مجوز سمت سرور نیست.

## همه صفحات متصل

پارامترهای :id/:operation URL قابل ثبت ثابت نیستند؛ از صفحه فهرست وارد شوید. مسیرهای مالی قدیمی و مسیرهای HR-dependent تا پذیرش مجوز/سازمان/قرارداد آماده ثبت جدید نیستند. وجود احتمالی منوهای قدیمی از ALMAS زنده بررسی نشده است؛ هرگز duplicate نسازید.

| عنوان فارسی | URL واقعی | منشأ | ثبت | آمادگی |
|---|---|---|---|---|
| بازگشت ورود الماس | `/signin-oidc` | EXISTING_ORIGINAL | DO_NOT_REGISTER_AUTH_CALLBACK | NOT_READY_FOR_NEW_REGISTRATION |
| خروج الماس | `/signout-oidc` | EXISTING_ORIGINAL | DO_NOT_REGISTER_AUTH_CALLBACK | NOT_READY_FOR_NEW_REGISTRATION |
| اجرای فرمول | `/formula-evaluator` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| توقف موردی اقساط | `/installment-suspensions` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| گزارش‌های وام | `/loan-reports` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| تنظیمات سامانه | `/loan-settings` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| ماشین حساب تسهیلات | `/loan-calculator` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| داشبورد | `/` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| داشبورد | `/dashboard` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| اطلاعات پایه / تعریف اطلاعات پایه | `/basic-info/base-info` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| اطلاعات پایه / تعریف اطلاعات پایه / شناسه رکورد / شناسه رکورد | `/basic-info/base-info/:id/:systemId` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| اطلاعات پایه / مقادیر اطلاعات پایه | `/basic-info/base-item` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| اطلاعات پایه / مقادیر اطلاعات پایه / شناسه رکورد | `/basic-info/base-item/:baseInfoId` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| اطلاعات پایه / مقادیر اطلاعات پایه / شناسه رکورد / شناسه رکورد / شناسه رکورد | `/basic-info/base-item/:baseInfoId/:operation/:baseItemId` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| اطلاعات پایه / تعریف ویژگی‌ها | `/basic-info/attribute-definition` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| اطلاعات پایه / تعریف ویژگی‌ها / ایجاد | `/basic-info/attribute-definition/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| اطلاعات پایه / تعریف ویژگی‌ها / ویرایش / شناسه رکورد | `/basic-info/attribute-definition/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| وام / درخواست‌های وام / اعلام نظر ضمانت | `/loan/applications/guarantees` | EXISTING_REENGINEERED | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| وام / درخواست‌های وام / اعلام نظر مسئول | `/loan/applications/manager` | EXISTING_REENGINEERED | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| وام / درخواست‌های وام / پیش‌نویس‌های من | `/loan/applications/drafts` | EXISTING_REENGINEERED | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| وام / درخواست‌های وام / مدیریت وثایق | `/loan/applications/collateral` | EXISTING_REENGINEERED | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| وام / درخواست‌های وام / مدارک درخواست | `/loan/applications/evidence` | EXISTING_REENGINEERED | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| وام / درخواست‌های وام / آمادگی درخواست | `/loan/applications/readiness` | EXISTING_REENGINEERED | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| وام / درخواست‌های وام / ایجاد پیش‌نویس | `/loan/applications/new-draft` | EXISTING_REENGINEERED | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| وام / درخواست‌های وام / پیش‌نویس‌های من / شناسه رکورد | `/loan/applications/drafts/:id` | EXISTING_REENGINEERED | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| وام / درخواست‌های وام | `/loan/applications` | EXISTING_REENGINEERED | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| وام / پیکربندی وام / بررسی فنی نسخه‌ها | `/loan/configuration/review-cases` | EXISTING_REENGINEERED | OWNER_REGISTER_REQUIRED | REGISTRABLE_FOR_SCOPED_ACCEPTANCE_NOT_PRODUCTION_CERTIFIED |
| وام / پیکربندی وام / فرمول‌های نسخه‌دار | `/loan/configuration/formula-definitions` | EXISTING_REENGINEERED | OWNER_REGISTER_REQUIRED | REGISTRABLE_FOR_SCOPED_ACCEPTANCE_NOT_PRODUCTION_CERTIFIED |
| وام / پیکربندی وام / نسخه‌های قانون وام / شناسه رکورد / بررسی نسخه قانون | `/loan/configuration/loan-policies/:id/review` | EXISTING_REENGINEERED | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| وام / پیکربندی وام / نسخه‌های قانون وام | `/loan/configuration/loan-policies` | EXISTING_REENGINEERED | OWNER_REGISTER_REQUIRED | REGISTRABLE_FOR_SCOPED_ACCEPTANCE_NOT_PRODUCTION_CERTIFIED |
| وام / پیکربندی وام / گروه‌های وام | `/loan/configuration/loan-groups` | EXISTING_REENGINEERED | OWNER_REGISTER_REQUIRED | REGISTRABLE_FOR_SCOPED_ACCEPTANCE_NOT_PRODUCTION_CERTIFIED |
| وام / پیکربندی وام / انواع وام | `/loan/configuration/loan-types` | EXISTING_REENGINEERED | OWNER_REGISTER_REQUIRED | REGISTRABLE_FOR_SCOPED_ACCEPTANCE_NOT_PRODUCTION_CERTIFIED |
| وام / اطلاعات قدیمی وام | `/loan/loan-info` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| وام / اطلاعات قدیمی وام / ایجاد | `/loan/loan-info/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| وام / اطلاعات قدیمی وام / ویرایش / شناسه رکورد | `/loan/loan-info/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| وام / عدم پرداخت | `/loan/non-payment` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| وام / عدم پرداخت / ایجاد | `/loan/non-payment/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| وام / عدم پرداخت / ویرایش / شناسه رکورد | `/loan/non-payment/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| مدیریت فرمول قدیمی / فرمول‌های قدیمی | `/formula-management/formula` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| مدیریت فرمول قدیمی / فرمول‌های قدیمی / ایجاد | `/formula-management/formula/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| مدیریت فرمول قدیمی / فرمول‌های قدیمی / ویرایش / شناسه رکورد / شناسه رکورد | `/formula-management/formula/edit/:id/:category` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| مدیریت فرمول قدیمی / متغیرها | `/formula-management/variables` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| مدیریت فرمول قدیمی / متغیرها / ایجاد | `/formula-management/variables/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| مدیریت فرمول قدیمی / متغیرها / ویرایش / شناسه رکورد | `/formula-management/variables/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| مدیریت فرمول قدیمی / دسته‌بندی متغیرها | `/formula-management/variable-category` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| مدیریت فرمول قدیمی / دسته‌بندی متغیرها / ایجاد | `/formula-management/variable-category/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| مدیریت فرمول قدیمی / دسته‌بندی متغیرها / ویرایش / شناسه رکورد | `/formula-management/variable-category/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / نرخ کارمزد / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/rule-fee-rate/:operation/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / نرخ کارمزد / ایجاد | `/loan-rule-engine/rule-fee-rate/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / نرخ کارمزد / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/rule-fee-rate/:operation/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / نرخ سود / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/rule-gain-rate/:operation/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / نرخ سود / ایجاد | `/loan-rule-engine/rule-gain-rate/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / نرخ سود / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/rule-gain-rate/:oparation/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / شرایط ضامن / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/rule-surety/:operator/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / شرایط ضامن / ایجاد | `/loan-rule-engine/rule-surety/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / شرایط ضامن / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/rule-surety/:operator/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / تسویه اقساط متوقف | `/loan-rule-engine/rule-stop-installment-settlment` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / تسویه اقساط متوقف / ایجاد | `/loan-rule-engine/rule-stop-installment-settlment/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / تسویه اقساط متوقف / ویرایش / شناسه رکورد | `/loan-rule-engine/rule-stop-installment-settlment/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / بیمه وام / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/loan-insurance/:operation/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / بیمه وام / ایجاد | `/loan-rule-engine/loan-insurance/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / بیمه وام / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/loan-insurance/:operation/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / ماه‌های توقف اقساط | `/loan-rule-engine/rule-stop-installment-deduct-month` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / ماه‌های توقف اقساط / ایجاد | `/loan-rule-engine/rule-stop-installment-deduct-month/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / ماه‌های توقف اقساط / ویرایش / شناسه رکورد | `/loan-rule-engine/rule-stop-installment-deduct-month/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / تسویه مانده اقساط / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/rule-remain-installment-settlment/:operator/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / تسویه مانده اقساط / ایجاد | `/loan-rule-engine/rule-remain-installment-settlment/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / تسویه مانده اقساط / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/rule-remain-installment-settlment/:operator/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / بیمه مشترک انواع وام | `/loan-rule-engine/rule-loan-type-shared-insurance` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / بیمه مشترک انواع وام / ایجاد | `/loan-rule-engine/rule-loan-type-shared-insurance/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / بیمه مشترک انواع وام / ویرایش / شناسه رکورد | `/loan-rule-engine/rule-loan-type-shared-insurance/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / وام‌های لازم به تسویه | `/loan-rule-engine/rule-loan-type-need-settlement` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / وام‌های لازم به تسویه / ایجاد | `/loan-rule-engine/rule-loan-type-need-settlement/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / وام‌های لازم به تسویه / ویرایش / شناسه رکورد | `/loan-rule-engine/rule-loan-type-need-settlement/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / وام‌های لازم به کسر مانده | `/loan-rule-engine/rule-loan-type-need-deduct-remain` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / وام‌های لازم به کسر مانده / ایجاد | `/loan-rule-engine/rule-loan-type-need-deduct-remain/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / وام‌های لازم به کسر مانده / ویرایش / شناسه رکورد | `/loan-rule-engine/rule-loan-type-need-deduct-remain/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / مدارک قانون / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/rule-document-type/:operator/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / مدارک قانون / ایجاد | `/loan-rule-engine/rule-document-type/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / مدارک قانون / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/rule-document-type/:operator/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / دوره‌های تقسیط / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/rule-installment-periods/:operation/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / دوره‌های تقسیط / ایجاد | `/loan-rule-engine/rule-installment-periods/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / دوره‌های تقسیط / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/rule-installment-periods/:operation/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / شرایط قانون / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/loan-condition/:operation/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / شرایط قانون / ایجاد | `/loan-rule-engine/loan-condition/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / شرایط قانون / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/loan-condition/:operation/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / فهرست قوانین قدیمی | `/loan-rule-engine/rule-engine` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / فهرست قوانین قدیمی / ایجاد | `/loan-rule-engine/rule-engine/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / فهرست قوانین قدیمی / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/rule-engine/:operation/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| قوانین قدیمی وام / فهرست قوانین قدیمی / شناسه رکورد / شناسه رکورد | `/loan-rule-engine/rule-engine/:operation/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| احراز شرایط | `/eligibility` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| سرفصل‌های حسابداری / سرفصل قابل پرداخت | `/account-heading/account-payble-val` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| سرفصل‌های حسابداری / سرفصل قابل پرداخت / ایجاد | `/account-heading/account-payble-val/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| سرفصل‌های حسابداری / سرفصل قابل پرداخت / ویرایش / شناسه رکورد | `/account-heading/account-payble-val/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| سرفصل‌های حسابداری / درآمد سال‌های آتی | `/account-heading/account-next-year-income` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| سرفصل‌های حسابداری / درآمد سال‌های آتی / ایجاد | `/account-heading/account-next-year-income/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| سرفصل‌های حسابداری / درآمد سال‌های آتی / ویرایش / شناسه رکورد | `/account-heading/account-next-year-income/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| سرفصل‌های حسابداری / سرفصل بدهی وام | `/account-heading/account-loan-debt` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| سرفصل‌های حسابداری / سرفصل بدهی وام / ایجاد | `/account-heading/account-loan-debt/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| سرفصل‌های حسابداری / سرفصل بدهی وام / ویرایش / شناسه رکورد | `/account-heading/account-loan-debt/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| سرفصل‌های حسابداری / سرفصل بیمه وام | `/account-heading/account-loan-insurance` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| سرفصل‌های حسابداری / سرفصل بیمه وام / ایجاد | `/account-heading/account-loan-insurance/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| سرفصل‌های حسابداری / سرفصل بیمه وام / ویرایش / شناسه رکورد | `/account-heading/account-loan-insurance/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| سرفصل‌های حسابداری / سرفصل بستانکاران | `/account-heading/account-creditors` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| سرفصل‌های حسابداری / سرفصل بستانکاران / ایجاد | `/account-heading/account-creditors/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| سرفصل‌های حسابداری / سرفصل بستانکاران / ویرایش / شناسه رکورد | `/account-heading/account-creditors/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| درخواست‌های قدیمی وام | `/loan-requests` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| درخواست‌های قدیمی وام / ایجاد | `/loan-requests/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| درخواست‌های قدیمی وام / ویرایش / شناسه رکورد | `/loan-requests/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| پرداخت‌های قدیمی وام | `/loan-payments` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| پرداخت‌های قدیمی وام / ایجاد | `/loan-payments/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| پرداخت‌های قدیمی وام / ویرایش / شناسه رکورد | `/loan-payments/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| مجوزات / مجوزهای کسب‌وکار | `/licensing/authorization` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| مجوزات / مجوزهای کسب‌وکار / ایجاد | `/licensing/authorization/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| مجوزات / مجوزهای کسب‌وکار / ویرایش / شناسه رکورد | `/licensing/authorization/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| تنظیم دوره اقساط | `/arrange-installment-period` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| تنظیم دوره اقساط / ایجاد | `/arrange-installment-period/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| تنظیم دوره اقساط / ویرایش / شناسه رکورد | `/arrange-installment-period/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| اقساط | `/installment` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| اقساط / ایجاد | `/installment/create` | EXISTING_ORIGINAL | OWNER_VERIFY_EXISTING_BEFORE_REGISTER | NOT_READY_FOR_NEW_REGISTRATION |
| اقساط / ویرایش / شناسه رکورد | `/installment/edit/:id` | EXISTING_ORIGINAL | DO_NOT_REGISTER_PARAMETERIZED | NOT_READY_FOR_NEW_REGISTRATION |
| ورود | `/auth` | EXISTING_ORIGINAL | DO_NOT_REGISTER_AUTH_CALLBACK | NOT_READY_FOR_NEW_REGISTRATION |

## پوشش و استثناها

- 233 route متصل؛ 122 صفحه؛ 303 declaration در تمام سورس Angular.
- فایل‌های دارای route غیرمتصل: 34؛ جزئیات و شماره خط در JSON. این‌ها URL عملیاتی فرض نشده‌اند.
- callbackهای ورود/خروج، wildcard/redirect، demo و development ثبت نشوند.
- HR گزارش کاربر جاری، scope سازمانی یا مجوز پردازش پرونده دیگران را اثبات نمی‌کند.
- این دو فایل داخل مخزن frontend نسخه‌بندی می‌شوند؛ اسناد root خارج Git باقی می‌مانند.

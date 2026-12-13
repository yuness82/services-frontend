# ALMAS menu initialization — MENU-INIT-01

وضعیت: اصلاح و تست تأیید شده؛ پذیرش کامل نشست واقعی VERIFYING است.

## علت دقیق

AppMenu.ngOnInit در production=false منوی ثابت developmentNavigation را می‌ساخت و پیش از getRoutes برمی‌گشت. localhost:4214 محیط عادی development است؛ بنابراین GET اصلاً اجرا نمی‌شد. تست قبلی نیز همین عدم درخواست را الزام می‌کرد. در شاخه production هم درخواست منتظر loadUser غیرهمزمان نمی‌ماند و AuthGuard پیش از بازیابی نشست تصمیم می‌گرفت. اشتراک‌های تودرتو و خطای بدون حالت نمایشی نیز اصلاح شدند.

## مرجع، قرارداد و اصلاح

مرجع فقط‌خواندنی `D:/services/services/oauth-postgres-version-frontend-master/src.zip` با SHA256 `431e2c62099141f159dc3b6ba48987f72e3ac59b82b190cb726909abe055fd2b` بررسی شد: زیر src/app، فایل‌های layout/app.layout.component.html، layout/sidebar/app.sidebar.component.ts/html، layout/menu/app.menu.component.ts/html، layout/menu/app.menu.service.ts، @services/auth.service.ts و @services/http-interceptor.interceptor.ts خوانده شدند.

اتصال فعلی Layout -> Sidebar -> AppMenu و PanelMenuModule سالم بود. مرجع OAuth مسیر system-menu/oauth-system را می‌خواند؛ وام پروکسی موجود خودش را دارد و مسیر حفظ شد:

`GET https://localhost:3009/oauth/client/system/menu`

کنترلر موجود با JwtAuthGuard و currentUser.userSeq به `/system-menu/{userSeq}/21` متصل است. کد واقعی ALMAS فقط خوانده شد: SystemMenuController، SystemMenuService.getUserSystemMenu/createNgxMenu و ServiceResult. بدنه `ServiceResult.Success(ServiceResult.Success(tree))` است؛ ApiClientService بدنه HTTP را باز می‌کند و آرایه در body.data.data است. هر دو isSuccess و شکل داده بررسی می‌شوند. بک‌اند و ALMAS تغییر نکردند.

در هر دو محیط عادی، پس از نشست معتبر OIDC منو بارگیری می‌شود. AuthService پایان بازیابی، callback، renewal و خروج را اعلان می‌کند؛ AuthGuard منتظر initialized می‌ماند. authority، client_id21، callback و ورود موجود حفظ شدند. interceptor توکن واقعی را می‌فرستد و Bearer null تولید نمی‌کند.

درخواست همزمان مشترک و منو در حافظه همان حساب cache می‌شود؛ خروج/تعویض حساب منوی قبلی را پاک می‌کند. اشتراک‌ها قابل لغو هستند؛ retry فقط دستی و هنگام بارگذاری بدون درخواست تکراری است. title/link/icon/children/resourceId/resourceCode واقعی حفظ می‌شوند؛ children خالی مانع لینک برگ نیست و resourceهای NULL از نمایش حذف نمی‌شوند. لینک خارجی/ناامن اجرا نمی‌شود. p-panelMenu و بستن موجود سایدبار پس از NavigationEnd حفظ شدند. منوی ثابت مسیر عادی حذف شد؛ preview مستقل توسعه مسیر قبلی خود را دارد.

بارگذاری، شکست درخواست، پاسخ نامعتبر، منوی خالی و نبود نشست پیام‌های جدا دارند. نمایش منو هیچ مجوز عملیاتی ایجاد نمی‌کند. backend authorization، JWT validation، TLS، Redis، migrations و منطق مالی بدون تغییر هستند.

## فایل‌های تغییرکرده

- src/app/@services/auth-service/auth.service.ts: اعلان نشست و initialized
- src/app/@services/auth.guard.ts: انتظار پایان بازیابی نشست
- src/app/@services/http-interceptor.interceptor.ts: جلوگیری از Bearer null
- src/app/layout/menu/app.menu.component.ts: بارگیری وابسته به نشست، نگاشت و پاک‌سازی
- src/app/layout/menu/app.menu.component.html: PanelMenu و حالات وضعیت/retry
- src/app/layout/menu/app.menu.service.ts: قرارداد، اشتراک درخواست و cache حساب
- src/app/foundation/navigation/almas-menu-init.spec.ts: تست‌های جدید HTTP/auth/PrimeNG/navigation
- src/app/foundation/navigation/loan-navigation.spec.ts: حذف انتظار منسوخ عدم GET در محیط عادی توسعه
- src/app/foundation/ui/enterprise-ui.spec.ts: جایگزینی تست پیاده‌سازی قدیمی با پوشش جدید

## شواهد و محدودیت پذیرش

۲۹ تست هدفمند در ChromeHeadless موفق: auth دیرهنگام، هر دو محیط، هدر، GET واحد، cache/همزمانی، metadata/children خالی، خطا/retry، خروج/تعویض حساب/لغو و رندر واقعی p-panelMenu و کلیک Angular با داده تست. این‌ها پذیرش نشست واقعی نیستند. TypeScript موفق؛ ساخت production با hash `395db446f39d5947` موفق؛ بررسی امنیت ۳۴۴ فایل خروجی و diff-check موفق. هشدارهای موجود CommonJS/style باقی‌اند.

Chrome واقعی باز مالک روی `https://localhost:4214/#/loan/configuration/loan-types` بررسی شد: ردیف Fetch/XHR با نام menu و status200، پاسخ شامل title/link/resourceId/resourceCode/children و سایدبار دارای منو دیده شدند. URL کامل بالا از environment/ApiClient/controller تأیید می‌شود؛ هدرهای حساس باز/ثبت نشدند. تصویر مستقل Network/URL ذخیره نشده است؛ شاهد Network مشاهده‌ای است.

تصویر واقعی سایدبار مشاهده‌شده بدون توکن، خارج Git: `D:/services/services/loan/.local/almas-menu-sidebar-observed.png`. در این اندازه پنجره فقط بخشی از سایدبار دیده می‌شود. هنگام ادامه برای refresh، Computer Use به علت عدم تشخیص مطمئن URL مرورگر متوقف شد؛ ورودی دیگری به مرورگر ارسال نشد. کلیک و refresh نشست واقعی و پذیرش کامل نسخه نهایی NOT_VERIFIED هستند. status403 صفحات مدیریت مستقل از menu200 است و دستکاری نشد. موفقیت کامل اعلام نمی‌شود.

## تکمیل دستی دقیق

1. در Chrome وارد `https://localhost:4214` شوید؛ DevTools > Network > Fetch/XHR را باز و فهرست را پاک کنید. Authorization یا HAR حاوی توکن را ثبت/اشتراک نکنید.
2. صفحه احرازشده را Refresh کنید. پس از بازیابی نشست، GET دقیق `https://localhost:3009/oauth/client/system/menu` یک بار و200 باشد؛ آرایه در response.data.data باشد. فقط URL/status بخش General را ثبت کنید، بدون نمایش هدر حساس.
3. سایدبار را باز، عنوان‌ها/فرزندان را با پاسخ مقایسه و روی برگ ثبت‌شده کلیک کنید؛ URL Angular دقیقاً link همان برگ باشد. جابه‌جایی صفحات نباید GET تکراری بسازد.
4. همان صفحه را Refresh کنید: یک GET جدید پس از آمادگی نشست و بازگشت منو لازم است. خروج باید منوی حساب قبلی را پاک کند. resource NULL مجوز ایجاد/ویرایش نمی‌دهد.
5. از سایدبار باز تصویر بگیرید. شکست دریافت باید پیام و تلاش دوباره داشته باشد؛ تلاش دستی فقط یک GET ارسال کند.

لاگ محلی: `../.local/almas-menu-tests.log` و `../.local/almas-menu-build.log`. هنگام ثبت گزارش، فضای دیسک پر شد؛ فقط پوشه کش Angular تولیدشدهٔ تست همین کار پاک شد و فضای کافی آزاد شد؛ داده یا منبعی حذف نشد. بک‌اند بدون تغییر. هش کامیت در Git و گزارش نهایی است. اسناد root خارج هر دو مخزن Git هستند.

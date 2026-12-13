import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { PersianTimestampPipe } from '../../foundation/ui/persian-presentation';
import { EditBoundaryDirective, allowEditLeave } from '../../foundation/ui/unsaved-changes';
import { ApplicationSectionNavComponent } from '../../foundation/ui/application-section-nav.component';
import { CommonModule } from '@angular/common';
import { Component, OnInit, Optional, ViewChild, inject } from '@angular/core';
import {
    PERSONNEL_PRESENTATION,
    ApplicationPeople,
    friendlyLoanTitle,
} from '../../foundation/ui/personnel-presentation';
import { EmployeeProfileComponent } from '../../foundation/ui/employee-profile.component';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { JourneyClient, JourneyView } from '../application-journey/journey.client';
import { AssessmentClient, AssessmentAudience, AssessmentCommand, AssessmentView } from './assessment.client';
@Component({
    standalone: true,
    imports: [
        ReferenceUiModule,
        CommonModule,
        FormsModule,
        HttpClientModule,
        RouterModule,
        PageFrameComponent,
        EditBoundaryDirective,
        ApplicationSectionNavComponent,
        PersianTimestampPipe,
        EmployeeProfileComponent,
    ],
    styleUrls: ['../../foundation/ui/application-workspace.scss'],
    template: ` <loan-page-frame
        title="بررسی شرایط و موارد باقی‌مانده"
        description="بدانید چه چیزی کامل شده و برای ادامه چه اقدامی لازم است"
        [loading]="loading"
        [error]="error"
        ><div dir="rtl" class="application-workspace" loanEditBoundary [pending]="pending || pendingBatch">
            <loan-application-section-nav [application]="selected"></loan-application-section-nav>
            <a routerLink="/loan/applications/collateral" [queryParams]="{ application: selected?.id }"
                >ملک و آمادگی رهن</a
            >
            <p role="status">نتایج آزمایشی،تأیید بانکی نیستند. ارسال رسمی و شماره درخواست در این صفحه فعال نیست.</p>
            <details class="advanced-panel" [open]="!selected">
                <summary>انتخاب پرونده و نمای مجاز</summary>
                <label for="assessment-view">نمای درخواستی</label
                ><p-dropdown inputId="assessment-view" [ngModel]="view" (ngModelChange)="changeView($event)" [disabled]="busy"
                    [options]="viewChoices" optionLabel="label" optionValue="value" [autoDisplayFirst]="false" [style]="{width:'100%'}"></p-dropdown>
                <p>انتخاب نما مجوز ایجاد نمی‌کند؛دامنه سمت سرور کنترل می‌شود.</p>
                <button pButton (click)="load()" [disabled]="busy">بازخوانی کارتابل</button>
                <p *ngIf="!loading && !items.length && !error">درخواستی در دامنه مجاز نیست.</p>
                <ul>
                    <li *ngFor="let item of items">
                        <label *ngIf="view === 'administrator'"
                            ><p-checkbox

                                [ngModel]="chosen.has(item.id)"
                                (onChange)="toggle(item.id)"
                                [disabled]="busy"
                             [binary]="true" [ngModelOptions]="{standalone:true}"></p-checkbox>انتخاب برای ارزیابی مستقل</label
                        ><button pButton (click)="open(item)" [disabled]="busy">
                            {{ friendlyTitle(loanTypeTitles[item.loanTypeRef]) }}
                        </button>
                    </li>
                </ul>
                <button pButton (click)="page(-20)" [disabled]="busy || offset === 0">قبلی</button
                ><button pButton (click)="page(20)" [disabled]="busy || !hasMore">بعدی</button>
                <section *ngIf="view === 'administrator'">
                    <p>هر مورد تراکنش و نتیجه مستقل دارد؛این عملیات بررسی رسمی گروهی نیست و قانون یکسان فرض نمی‌کند.</p>
                    <button pButton (click)="batch()" [disabled]="busy || !chosen.size">ارزیابی موارد منتخب</button>
                    <article *ngFor="let item of batchResults">
                        <p>{{ item.id }} — {{ item.status }} {{ item.message }}</p>
                        <button pButton *ngIf="item.result" (click)="showBatch(item.result)" [disabled]="busy">
                            نمایش نتیجه این مورد
                        </button>
                    </article>
                </section>
            </details>
            <section *ngIf="selected">
                <h2>چه مواردی برای تکمیل درخواست لازم است؟</h2>
                <loan-employee-profile [people]="people" [context]="true"></loan-employee-profile>
                <dl class="identity-grid" *ngIf="diagnosticsAllowed">
                    <div>
                        <dt>کارمند</dt>
                        <dd>
                            <bdi>{{ selected.subject?.employeeRef }}</bdi>
                        </dd>
                    </div>
                    <div>
                        <dt>متقاضی</dt>
                        <dd>
                            <bdi>{{ selected.subject?.applicantRef }}</bdi>
                        </dd>
                    </div>
                    <div>
                        <dt>ذی‌نفع مستقل</dt>
                        <dd>
                            <bdi>{{ selected.subject?.beneficiaryRef }}</bdi>
                        </dd>
                    </div>
                    <div>
                        <dt>منطقه</dt>
                        <dd>
                            <bdi>{{ selected.subject?.regionRef }}</bdi>
                        </dd>
                    </div>
                </dl>
                <p *ngIf="diagnosticsAllowed">بازبینی فعلی {{ selected.revision }}</p>
                <p>بررسی تازه، مدارک و پاسخ‌های فعلی را کنترل می‌کند؛ نبود اطلاعات به معنی رد صلاحیت نیست.</p>
                <button pButton (click)="assess()" [disabled]="busy">بررسی دوباره شرایط پرونده</button>
                <h3>نتیجه بررسی‌های قبلی</h3>
                <p *ngIf="!history.length">ارزیابی ثبت‌شده‌ای نیست.</p>
                <ul class="assessment-history">
                    <li *ngFor="let h of history">
                        <button pButton (click)="read(h.id)" [disabled]="busy">
                            {{ h.assessedAt | persianTimestamp }}
                        </button>
                    </li>
                </ul>
            </section>
            <section *ngIf="result">
                <h2>چه چیزی مانع ادامه درخواست است؟</h2>
                <p>
                    آخرین بررسی در
                    {{ result.assessedAt | persianTimestamp }}
                </p>
                <p *ngIf="result.requiresFreshAssessment || result.freshness?.state === 'STALE'" role="alert">
                    این نتیجه بازیابی‌شده یا کهنه است؛برای ادامه ارزیابی تازه لازم است.
                </p>
                <p *ngFor="let reason of result.freshness?.reasons">{{ freshnessReason(reason) }}</p>
                <p>
                    تکمیل مراحل درخواست:
                    {{ readinessLabel((result.currentReadiness || result.readiness).technicalWorkflow) }}؛ بررسی شرایط:
                    {{ readinessLabel((result.currentReadiness || result.readiness).businessChecks) }}؛آمادگی بررسی:
                    {{ readinessLabel((result.currentReadiness || result.readiness).furtherReview) }}
                </p>
                <p role="status">ارسال رسمی: غیرمجاز؛شماره رسمی صادر نشده؛تعهد مالی ایجاد نشده</p>
                <label class="workspace-actions"
                    ><p-checkbox  [(ngModel)]="showAllChecks"  [binary]="true"></p-checkbox> نمایش بررسی‌های تخصصی و همه نتایج</label
                >
                <p class="workspace-hint">
                    {{ visibleChecks.length }} مورد از {{ result.checks.length }} بررسی نمایش داده می‌شود. نتایج کامل با
                    گزینه بالا در دسترس‌اند.
                </p>
                <p *ngIf="view === 'applicant' && !showAllChecks && specializedChecks" class="workspace-hint">
                    {{ specializedChecks }} بررسی تخصصی وثیقه نیز نیازمند پیگیری کارشناس است. این موارد همچنان در نتیجه
                    آمادگی لحاظ شده‌اند.
                </p>
                <div *ngIf="view === 'applicant'" class="finding-list">
                    <article class="finding-card" *ngFor="let check of visibleChecks">
                        <header>
                            <h3>{{ checkTitle(check.id) }}</h3>
                            <span class="status-pill">{{ label(check.result) }}</span>
                        </header>
                        <p>{{ employeeReason(check) }}</p>
                        <p>
                            {{
                                check.blocksProgression
                                    ? 'این مورد هنوز مانع ادامه است.'
                                    : 'این مورد به‌تنهایی مانع ادامه نیست.'
                            }}
                        </p>
                        <a
                            *ngIf="findingDestination(check.id) as destination"
                            [routerLink]="destination.path"
                            [queryParams]="{ application: result.applicationId, section: destination.section }"
                            >{{ destination.label }}</a
                        >
                    </article>
                    <p *ngIf="!visibleChecks.length">
                        در فهرست فعلی مانعی نمایش داده نشده است؛ این به معنی مجازبودن ثبت رسمی نیست. نتیجه کامل و سایر
                        پیش‌نیازها باید بررسی شوند.
                    </p>
                </div>
                <table *ngIf="supportView">
                    <caption>
                        کنترل‌های صلاحیت و شواهد
                    </caption>
                    <thead>
                        <tr>
                            <th>کنترل / نیازمندی</th>
                            <th>نتیجه</th>
                            <th>دلیل و مانع</th>
                            <th>منشأ و زمان</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr *ngFor="let check of visibleChecks">
                            <td>
                                <strong>{{ checkTitle(check.id) }}</strong>
                                <p>{{ check.requirement }}</p>
                                <details>
                                    <summary>مرجع کنترل</summary>
                                    <bdi>{{ check.id }} / {{ check.parameter }}</bdi>
                                </details>
                            </td>
                            <td>
                                {{ label(check.result) }}؛{{
                                    check.blocksProgression ? 'مانع پیشرفت' : 'بدون منع این کنترل'
                                }}
                                <p>
                                    <bdi>{{ check.result }}</bdi>
                                </p>
                            </td>
                            <td>
                                <p>
                                    <bdi>{{ check.evidenceSource }}</bdi>
                                </p>
                                {{ check.reason }}
                                <p *ngIf="findingDestination(check.id) as destination">
                                    <a
                                        [routerLink]="destination.path"
                                        [queryParams]="{
                                            application: result.applicationId,
                                            section: destination.section,
                                        }"
                                        >{{ destination.label }}</a
                                    >
                                </p>
                                <ul>
                                    <li *ngFor="let dep of check.missingDependencies">{{ dep }}</li>
                                </ul>
                            </td>
                            <td>
                                {{
                                    check.evidenceSource
                                        ? syntheticContext
                                            ? 'اطلاعات محیط آزمایشی'
                                            : 'منبع ثبت‌شده این بررسی'
                                        : 'مدرک یا پاسخ دریافت نشده'
                                }}
                                /
                                {{
                                    check.evidenceTimestamp && evidenceTimeAvailable(check.evidenceTimestamp)
                                        ? (check.evidenceTimestamp | persianTimestamp)
                                        : 'زمان معتبر دریافت نشده'
                                }}
                            </td>
                        </tr>
                    </tbody>
                </table>
                <details class="advanced-panel" *ngIf="supportView">
                    <summary>مدارک و منشأ شواهد؛ جزئیات قابل پیگیری</summary>
                    <p>
                        مرجع موجود با سند تأییدشده متفاوت است؛بارگذاری یا اسکن واقعی در نبود قرارداد فایل ادعا نمی‌شود.
                    </p>
                    <ul>
                        <li *ngFor="let e of result.evidenceProvenance">
                            {{ e.kind }}؛{{ e.sourceRef || 'ناموجود' }}؛نسخه {{ e.revision }}؛
                            {{
                                syntheticContext
                                    ? 'شاهد مصنوعی دمو؛ فاقد اعتبار رسمی'
                                    : e.verified
                                      ? 'تأیید شده'
                                      : 'تأیید نشده'
                            }}؛زمان {{ e.observedAt | persianTimestamp }}
                        </li>
                    </ul>
                </details>
                <h3>چرا ثبت نهایی هنوز در دسترس نیست؟</h3>
                <p>
                    اتصال رسمی هویت و منابع انسانی، بررسی مدارک و تأیید ضوابط مالی مرتبط هنوز باید تکمیل شوند. تکمیل
                    مراحل آزمایشی جایگزین این تأییدها نیست.
                </p>
                <ul *ngIf="diagnosticsAllowed">
                    <li *ngFor="let b of result.readiness.activationBlockers">{{ b }}</li>
                </ul>
                <details class="advanced-panel" *ngIf="diagnosticsAllowed">
                    <summary>شناسه و اثر انگشت ارزیابی</summary>
                    <p>
                        <bdi>{{ result.applicationId }}</bdi>
                    </p>
                    <p>
                        <bdi>{{ result.fingerprint }}</bdi>
                    </p>
                </details>
            </section>
            <p *ngIf="(pending || pendingBatch) && loading" role="status">
                در حال ثبت ارزیابی؛ لطفاً منتظر پاسخ بمانید.
            </p>
            <section *ngIf="pendingBatch && !loading">
                <p role="alert">نتیجه گروه نامشخص؛شناسه مستقل هر مورد محفوظ است.</p>
                <ul>
                    <li *ngFor="let item of pendingBatch">{{ item.id }} / {{ item.operationId }}</li>
                </ul>
                <button pButton (click)="batch()" [disabled]="loading">تکرار همان موارد با شناسه‌های قبلی</button>
            </section>
            <p *ngIf="pending && !loading" role="alert">
                نتیجه نامشخص؛{{ pending.key }}<button pButton (click)="retry()" [disabled]="loading">تکرار همان ارزیابی</button
                ><button pButton (click)="recover()" [disabled]="loading">بازیابی همان عملیات</button>
            </p>
            <details class="advanced-panel">
                <summary>پیگیری ارزیابی ذخیره‌شده در جلسه قبل</summary>
                <label for="assessment-operation">کد پیگیری ذخیره قبلی</label
                ><input pInputText id="assessment-operation" [(ngModel)]="operationKey" /><button pButton
                    (click)="recoverPrevious()"
                    [disabled]="busy || !selected || !operationKey"
                >
                    بازیابی ارزیابی جلسه قبل
                </button>
            </details>
            <p role="status">{{ message }}</p>
        </div></loan-page-frame
    >`,
})
export class AssessmentComponent implements OnInit {
    readonly viewChoices=[{value:'applicant',label:'درخواست‌های خودم'},{value:'administrator',label:'کارتابل کارشناس مجاز'}];
    get supportView() {
        return this.diagnosticsAllowed || this.view === 'administrator';
    }
    employeeReason(check: import('./assessment.client').CheckView) {
        if (check.result === 'PASS') return 'این کنترل با شواهد همین بررسی عبور کرده است؛ تصویب وام محسوب نمی‌شود.';
        if (check.result === 'NOT_APPLICABLE') return 'این شرط طبق اطلاعات این بررسی برای پرونده اعمال نشده است.';
        if (check.id.startsWith('document') || check.id === 'documents')
            return 'مدارک شما هنوز کامل یا تأیید نشده است. فهرست مدارک و نظر بررسی‌کننده را ببینید.';
        if (check.id.startsWith('inquiry') || check.id === 'inquiries')
            return 'استعلام موردنیاز هنوز تکمیل یا تأیید نشده است؛ وضعیت پاسخ را پیگیری کنید.';
        if (check.id === 'guarantor-decisions') return 'در انتظار تکمیل پاسخ ضامن هستیم؛ وضعیت ضمانت را بررسی کنید.';
        if (check.id === 'same-region-applications' && check.result === 'FAIL')
            return 'در منطقه جاری درخواست در جریان وجود دارد.';
        if (check.id === 'cross-region-applications' && check.result === 'FAIL')
            return 'در منطقه دیگری درخواست مرتبط در جریان است؛ کارشناس باید تعارض را بررسی کند.';
        if (check.result === 'POLICY_UNRESOLVED')
            return 'ضابطه لازم هنوز تأیید یا تعیین نشده است؛ پیگیری با کارشناس و مرجع مجاز است.';
        if (check.result === 'AUTHORIZATION_REQUIRED') return 'ادامه این مورد به مجوز معتبر از مرجع مجاز نیاز دارد.';
        if (check.result === 'EVIDENCE_UNAVAILABLE')
            return 'اطلاعات معتبر این بررسی در دسترس نیست؛ باید از مرجع مربوط دریافت شود. این وضعیت رد صلاحیت نیست.';
        if (check.result === 'WARNING')
            return 'این مورد نیازمند توجه و بررسی است؛ اثر آن بر ادامه درخواست طبق نتیجه ثبت‌شده مشخص شده است.';
        return 'این کنترل عبور نکرده است؛ کارشناس باید علت ثبت‌شده و راه اصلاح را با شما بررسی کند.';
    }
    freshnessReason(code: string) {
        return (
            (
                {
                    APPLICATION_REVISION_CHANGED: 'اطلاعات درخواست پس از این بررسی تغییر کرده است.',
                    HR_CHANGED: 'اطلاعات منابع انسانی تغییر کرده است؛ بررسی دوباره لازم است.',
                    EXTERNAL_EVIDENCE_CHANGED_OR_UNAVAILABLE:
                        'اطلاعات یا پاسخ یکی از مراجع تغییر کرده یا اکنون در دسترس نیست.',
                    SOURCE_HEAD_CHANGED: 'مدارک یا اطلاعات مبنای بررسی به‌روز شده‌اند.',
                    EVIDENCE_EXPIRED: 'اعتبار زمانی بخشی از اطلاعات به پایان رسیده است.',
                } as Record<string, string>
            )[code] || 'این بررسی باید با اطلاعات فعلی دوباره انجام شود.'
        );
    }
    private personnel = inject(PERSONNEL_PRESENTATION, { optional: true });
    people: ApplicationPeople | null = null;
    diagnosticsAllowed = false;
    friendlyTitle = friendlyLoanTitle;
    showAllChecks = false;
    evidenceTimeAvailable(value: string) {
        return Date.parse(value) !== 0 && Number.isFinite(Date.parse(value));
    }
    get specializedChecks() {
        return this.result?.checks.filter((c) => c.id.startsWith('collateral:') && c.blocksProgression).length ?? 0;
    }
    get visibleChecks() {
        return (
            this.result?.checks.filter(
                (c) =>
                    this.showAllChecks ||
                    ((c.blocksProgression || c.result === 'WARNING') &&
                        (this.view === 'administrator' || !c.id.startsWith('collateral:'))),
            ) ?? []
        );
    }
    readinessLabel(value: string) {
        return (
            (
                {
                    COMPLETE: 'کامل در این ارزیابی',
                    INCOMPLETE: 'نیازمند تکمیل',
                    PASSED: 'کنترل‌های این ارزیابی عبور کرده‌اند',
                    FAILED: 'کنترل ناموفق وجود دارد',
                    STALE_REASSESSMENT_REQUIRED: 'نتیجه کهنه؛ ارزیابی تازه لازم است',
                    BLOCKED: 'مسدود؛ موانع را بررسی کنید',
                    READY: 'آماده بررسی فنی؛ فاقد تأیید رسمی',
                    MISSING_EVIDENCE: 'شواهد ناقص است',
                    POLICY_UNRESOLVED: 'سیاست تأیید نشده',
                } as Record<string, string>
            )[value] ?? (this.supportView ? value : 'نیازمند بررسی')
        );
    }
    checkTitle(id: string) {
        if (id.startsWith('collateral:'))
            return (
                'وثیقه — ' +
                ((
                    {
                        policy: 'سیاست وثیقه',
                        property: 'مشخصات ملک',
                        'physical-identity': 'هویت فیزیکی ملک',
                        usage: 'سابقه استفاده از ملک',
                        valuation: 'ارزیابی ملک',
                        'latest-valuation': 'آخرین ارزیابی',
                        'valuation-review': 'بررسی ارزیابی',
                        value: 'کفایت ارزش',
                        seller: 'رابطه فروشنده',
                        owner: 'مالک قانونی',
                        'document-DEED': 'سند ملک',
                        'document-VALUATION': 'مدرک ارزیابی',
                        'document-MORTGAGE': 'مدرک رهن',
                        legal: 'تأیید قانونی',
                    } as Record<string, string>
                )[id.split(':').pop()!] ?? 'کنترل تکمیلی')
            );
        if (id.startsWith('document-') || id === 'documents') return 'مدارک مورد نیاز سیاست';
        if (id.startsWith('inquiry-') || id === 'inquiries') return 'شواهد استعلام';
        return (
            (
                {
                    'applicant-decision': 'تصمیم متقاضی',
                    'manager-decision': 'بررسی مسئول مستقیم',
                    'guarantor-decisions': 'تصمیم‌های ضامنین',
                    scope: 'دامنه سازمانی',
                    identity: 'هویت و رابطه ذی‌نفع',
                    employmentStatusRefs: 'وضعیت اشتغال',
                    employmentTypeRefs: 'نوع استخدام',
                    postRefs: 'پست سازمانی',
                    organizationRefs: 'واحد سازمانی',
                    minimumServiceYears: 'حداقل سابقه خدمت',
                    minimumPostYears: 'سابقه پست',
                    ageServiceLimits: 'محدودیت سن و سابقه',
                    maximumPayments: 'حداکثر دفعات پرداخت',
                    minimumRepeatInterval: 'فاصله پرداخت مجدد',
                    minimumRepaidPercent: 'درصد بازپرداخت قبلی',
                    minimumRepaidInstallments: 'تعداد اقساط بازپرداخت‌شده',
                    requireChangedCeiling: 'تغییر سقف مبلغ',
                    settleLoanTypeIds: 'وام‌های لازم به تسویه',
                    deductLoanTypeIds: 'وام‌های لازم به کسر مانده',
                    minimumRetirementFundBalance: 'موجودی صندوق بازنشستگی',
                    collateralRefs: 'وثیقه مورد نیاز',
                    transactionTypeRef: 'نوع مورد معامله',
                    'same-region-applications': 'درخواست در منطقه جاری',
                    'cross-region-applications': 'درخواست در سایر مناطق',
                    'repayment-history': 'سابقه بازپرداخت',
                    'guarantor-eligibility': 'صلاحیت مستقل ضامن',
                    'special-groups': 'گروه‌های ویژه',
                    workflow: 'تکمیل گردش فنی',
                    catalog: 'وضعیت نوع وام',
                    policy: 'سیاست قابل اعمال',
                    personnel: 'اطلاعات منابع انسانی',
                    'current-applications': 'درخواست‌های در جریان',
                    'previous-loans': 'سوابق وام و بازپرداخت',
                } as Record<string, string>
            )[id] ?? (this.supportView ? id : 'بررسی تکمیلی پرونده')
        );
    }
    findingDestination(id: string): { path: string; section: string; label: string } | null {
        if (id === 'documents' || id.startsWith('document-'))
            return { path: '/loan/applications/evidence', section: 'documents', label: 'بررسی مدارک همین پرونده' };
        if (id === 'inquiries' || id.startsWith('inquiry-'))
            return { path: '/loan/applications/evidence', section: 'inquiries', label: 'پیگیری استعلام همین پرونده' };
        if (id === 'guarantor-decisions')
            return { path: '/loan/applications', section: 'guarantors', label: 'بررسی تصمیم ضامنین' };
        if (id === 'manager-decision' || id === 'manager-review')
            return { path: '/loan/applications', section: 'manager', label: 'پیگیری بررسی مدیر' };
        if (id.startsWith('collateral:'))
            return { path: '/loan/applications/collateral', section: 'readiness', label: 'پیگیری وثیقه با کارشناس' };
        return null;
    }
    ngOnDestroy() {
        this.contextSubscription?.unsubscribe();
    }
    @ViewChild(EditBoundaryDirective) edits?: EditBoundaryDirective;
    private openedContext = '';
    private contextSubscription?: import('rxjs').Subscription;
    private followContext() {
        const id = this.route?.snapshot?.queryParamMap.get('application');
        this.section = this.route?.snapshot?.queryParamMap.get('section') === 'inquiries' ? 'inquiries' : 'documents';
        if (!id || id === this.openedContext) return;
        if (!allowEditLeave(this.edits, () => this.followContext())) return;
        this.openedContext = id;
        this.loading = true;
        this.journeys.read(id, this.view).subscribe({
            next: (item) => {
                if (this.openedContext === id) this.open(item);
            },
            error: () => {
                if (this.openedContext !== id) return;
                this.selected = null;
                this.result = null;
                this.history = [];
                this.loading = false;
                this.error = 'پرونده در دامنه مجاز قابل دریافت نیست.';
            },
        });
    }
    section = 'documents';
    loanTypeTitles: Record<string, string> = {};
    syntheticContext = false;
    view: AssessmentAudience = 'applicant';
    items: JourneyView[] = [];
    selected: JourneyView | null = null;
    history: any[] = [];
    result: AssessmentView | null = null;
    loading = false;
    error = '';
    message = '';
    pending: AssessmentCommand | null = null;
    operationKey = '';
    offset = 0;
    hasMore = false;
    chosen = new Set<string>();
    batchResults: any[] = [];
    pendingBatch: { id: string; operationId: string; expectedRevision: string }[] | null = null;
    constructor(
        private client: AssessmentClient,
        private journeys: JourneyClient,
        @Optional() private route: ActivatedRoute,
        @Optional() private router: Router,
    ) {}
    get busy() {
        return this.loading || !!this.pending || !!this.pendingBatch;
    }
    ngOnInit() {
        this.contextSubscription = this.route?.queryParamMap?.subscribe(() => this.followContext());
        this.load();
    }
    label(v: string) {
        return (
            (
                {
                    PASS: 'موفق',
                    FAIL: 'ناموفق',
                    WARNING: 'هشدار',
                    AUTHORIZATION_REQUIRED: 'مجوز معتبر لازم است',
                    EVIDENCE_UNAVAILABLE: 'اطلاعات تأییدشده در دسترس نیست',
                    POLICY_UNRESOLVED: 'سیاست تعیین نشده',
                    NOT_APPLICABLE: 'این شرط اعمال نمی‌شود',
                } as Record<string, string>
            )[v] ?? v
        );
    }
    changeView(view: typeof this.view) {
        if (!allowEditLeave(this.edits, () => this.changeView(view))) return;
        this.view = view;
        this.switchView();
    }
    switchView() {
        this.openedContext = '';
        this.items = [];
        this.selected = null;
        this.result = null;
        this.history = [];
        this.chosen.clear();
        this.batchResults = [];
        this.offset = 0;
        this.load();
    }
    load() {
        this.loading = true;
        this.error = '';
        this.journeys.list(this.view, this.offset).subscribe({
            next: (r) => {
                this.items = r.items;
                this.followContext();
                this.hasMore = r.hasMore;
                this.loading = false;
            },
            error: () => {
                this.items = [];
                this.loading = false;
                this.error = 'دامنه یا اتصال معتبر IAM/HR موجود نیست؛داده جایگزین نداریم.';
            },
        });
    }
    page(delta: number) {
        this.offset = Math.max(0, this.offset + delta);
        this.chosen.clear();
        this.load();
    }
    open(item: JourneyView) {
        if (!allowEditLeave(this.edits, () => this.open(item))) return;
        this.section = this.route?.snapshot?.queryParamMap.get('section') === 'inquiries' ? 'inquiries' : 'documents';
        this.openedContext = item.id;
        this.selected = item;
        this.people = null;
        this.personnel?.application(item.id).subscribe({
            next: (p) => {
                if (this.selected?.id === item.id) this.people = p;
            },
            error: () => {
                this.people = null;
            },
        });
        this.loading = false;
        if (this.router)
            void this.router.navigate([], {
                relativeTo: this.route,
                queryParams: { application: item.id },
                queryParamsHandling: 'merge',
                replaceUrl: true,
            });
        this.result = null;
        this.history = [];
        this.loadHistory();
    }
    loadHistory() {
        if (this.selected) {
            const id = this.selected.id,
                view = this.view;
            this.client.history(id, view).subscribe({
                next: (r) => {
                    if (this.selected?.id === id && this.view === view) this.history = r;
                },
                error: () => {
                    if (this.selected?.id === id && this.view === view) {
                        this.history = [];
                        this.error = 'سوابق در دامنه مجاز قابل دریافت نیستند.';
                    }
                },
            });
        }
    }
    assess() {
        if (!this.selected || this.busy) return;
        this.pending = {
            id: this.selected.id,
            key: crypto.randomUUID(),
            view: this.view,
            body: { expectedRevision: this.selected.revision },
        };
        this.retry();
    }
    retry() {
        if (!this.pending || this.loading) return;
        this.loading = true;
        this.error = '';
        this.client.assess(this.pending).subscribe({ next: (r) => this.success(r), error: (e) => this.failure(e) });
    }
    success(r: AssessmentView) {
        this.result = r;
        this.pending = null;
        this.loading = false;
        this.message = 'ارزیابی و حسابرسی ثبت شد؛ارسال رسمی انجام نشد.';
        this.loadHistory();
    }
    failure(e: any) {
        this.loading = false;
        this.error =
            e.status === 409
                ? 'درخواست یا منبع تغییر کرده است؛نسخه جدید را بازخوانی کنید.'
                : e.status === 403 || e.status === 404
                  ? 'مجوز دسترسی این درخواست تأیید نشد.'
                  : 'شواهد یا نتیجه عملیات در دسترس نیست؛همان عملیات را بازیابی کنید.';
        if (e.status >= 400 && e.status < 500) this.pending = null;
    }
    recover() {
        if (!this.pending) return;
        this.loading = true;
        this.client.recover(this.pending).subscribe({ next: (r) => this.success(r), error: (e) => this.failure(e) });
    }
    recoverPrevious() {
        if (this.selected) {
            this.pending = {
                id: this.selected.id,
                key: this.operationKey,
                view: this.view,
                body: { expectedRevision: this.selected.revision },
            };
            this.recover();
        }
    }
    read(id: string) {
        if (!this.selected) return;
        this.loading = true;
        this.client.read(this.selected.id, id, this.view).subscribe({
            next: (r) => {
                this.result = r;
                this.loading = false;
            },
            error: (e) => this.failure(e),
        });
    }
    toggle(id: string) {
        this.chosen.has(id) ? this.chosen.delete(id) : this.chosen.add(id);
    }
    batch() {
        if (this.loading || this.pending || this.view !== 'administrator') return;
        if (!this.pendingBatch)
            this.pendingBatch = this.items
                .filter((i) => this.chosen.has(i.id))
                .map((i) => ({ id: i.id, expectedRevision: i.revision, operationId: crypto.randomUUID() }));
        this.loading = true;
        this.client.batch(this.view, this.pendingBatch).subscribe({
            next: (r) => {
                this.batchResults = r.results;
                this.pendingBatch = null;
                this.loading = false;
            },
            error: (e) => {
                this.loading = false;
                this.error = 'نتیجه گروه نامشخص است؛شناسه‌های همان موارد را حفظ و همان گروه را بازیابی/تکرار کنید.';
                if (e.status >= 400 && e.status < 500) this.pendingBatch = null;
            },
        });
    }
    showBatch(result: AssessmentView) {
        this.selected = this.items.find((i) => i.id === result.applicationId) ?? null;
        this.result = result;
        this.loadHistory();
    }
}

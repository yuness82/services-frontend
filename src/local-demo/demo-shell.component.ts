import { UnsavedChanges } from '../app/foundation/ui/unsaved-changes';
import { Component, OnInit, DoCheck, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { DemoSession } from './demo-session';
import { EnterpriseThemeService } from '../app/foundation/ui/enterprise-theme.service';
import { BreadcrumbComponent } from '../app/foundation/ui/breadcrumb.component';
@Component({
    selector: 'app-root',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule, BreadcrumbComponent],
    template: ` <div
            *ngIf="session.identityChange.blocked"
            class="demo-identity-blocker"
            role="alertdialog"
            aria-labelledby="changed-persona-title"
            aria-modal="true"
        >
            <section>
                <h2 id="changed-persona-title">هویت دمو در تب دیگری تغییر کرده است</h2>
                <p>
                    فرم و ورودی محلی حفظ شده‌اند. ارسال درخواست از این صفحه متوقف است. برای ذخیره یا بازیابی عملیات،
                    ابتدا به شخصیت قبلی بازگردید.
                </p>
                <button #restoreIdentity (click)="restorePersona()" [disabled]="switching">
                    بازگشت به شخصیت قبلی و حفظ فرم
                </button>
                <p role="alert">{{ error }}</p>
            </section>
        </div>
        <div [attr.inert]="session.identityChange.blocked ? '' : null">
            <div class="demo-ribbon" role="note">
                LOCAL DEMO / TEST DATA — تمام هویت‌ها و داده‌ها مصنوعی‌اند؛ ارسال رسمی، پرداخت و رهن قانونی مسدود است.
            </div>
            <div class="layout-wrapper demo-layout" [class.layout-mobile-active]="navigationOpen">
                <header class="layout-topbar">
                    <button
                        class="layout-topbar-button demo-nav-toggle"
                        aria-label="باز و بسته کردن منو"
                        (click)="navigationOpen = !navigationOpen"
                    >
                        <i class="pi pi-bars" aria-hidden="true"></i></button
                    ><a class="layout-topbar-logo" routerLink="/"
                        ><span class="brand-emblem"><i class="pi pi-building" aria-hidden="true"></i></span
                        ><span class="demo-brand-title">سامانه جامع خدمات رفاهی</span></a
                    >
                    <label class="demo-persona"
                        >هویت مصنوعی دمو
                        <select
                            aria-label="هویت مصنوعی دمو"
                            [(ngModel)]="persona"
                            (ngModelChange)="switchPersona()"
                            [disabled]="switching"
                        >
                            <option value="">انتخاب کنید</option>
                            <option *ngFor="let p of people" [value]="p.id">{{ p.label }}</option>
                        </select></label
                    >
                    <button class="layout-topbar-button" (click)="theme.toggle()" aria-label="تغییر نمای روشن و تیره">
                        <i class="pi pi-moon" aria-hidden="true"></i>
                    </button>
                </header>
                <aside class="layout-sidebar">
                    <div class="sidebar-heading">
                        <strong>{{
                            session.current.value?.hr?.profile?.fullName ||
                                session.current.value?.label ||
                                'محیط محلی دمو'
                        }}</strong
                        ><small>{{ session.current.value?.hr?.profile?.unitTitle || 'خدمات وام کارکنان' }}</small>
                    </div>
                    <nav aria-label="خدمات مجاز شخصیت دمو">
                        <a
                            *ngFor="let path of session.current.value?.allowedPaths"
                            [routerLink]="path"
                            routerLinkActive="demo-active"
                            (click)="navigationOpen = false"
                            >{{ session.title(path) }}</a
                        >
                    </nav>
                </aside>
                <main class="layout-main-container">
                    <loan-breadcrumb></loan-breadcrumb>
                    <p *ngIf="error" role="alert">{{ error }}</p>
                    <details
                        *ngIf="session.current.value?.persona === 'administrator' && session.current.value as s"
                        class="demo-guide"
                    >
                        <summary>راهنمای داده نمونه این شخصیت</summary>
                        <p>این اطلاعات فقط برای تجربه تعاملی مصنوعی هستند؛ شواهد رسمی بانکی یا منابع انسانی نیستند.</p>
                        <p>
                            هویت: <bdi>{{ s.personRef }}</bdi
                            >؛دامنه: {{ s.scopes.join('، ') }}
                        </p>
                        <p *ngIf="s.subject">
                            کارمند: <bdi>{{ s.subject.employeeRef }}</bdi
                            >؛ذی‌نفع: <bdi>{{ s.subject.beneficiaryRef }}</bdi>
                        </p>
                        <p>ضامن پیشنهادی نمونه: <bdi>DEMO-GUARANTOR-NORTH</bdi></p>
                        <p>
                            واحد مبالغ مصنوعی: <bdi>DEMO_UNIT_NOT_BANK_CURRENCY</bdi>؛ هیچ تبدیل ریال/تومان انجام
                            نمی‌شود.
                        </p>
                        <details *ngIf="s.payrollPreview as payroll">
                            <summary>داده حقوق مصنوعی برای ورودی صریح آزمایش</summary>
                            <p>
                                منشأ <bdi>{{ payroll.sourceRef }}</bdi
                                >؛ کارمند <bdi>{{ payroll.employeeRef }}</bdi
                                >؛ فاقد اعتبار رسمی. فقط متغیر استفاده‌شده را در آزمایش وارد کنید؛ واحد و قرارداد مالی
                                تأیید نشده‌اند.
                            </p>
                            <dl>
                                <div *ngFor="let entry of payroll.inputs | keyvalue">
                                    <dt>
                                        <bdi>{{ entry.key }}</bdi>
                                    </dt>
                                    <dd>
                                        <bdi>{{ entry.value }}</bdi>
                                    </dd>
                                </div>
                            </dl>
                        </details>
                        <p>
                            پرونده‌ها با نوع‌های وام نمونه متفاوت برای مشاهده مراحل مختلف ایجاد شده‌اند؛ صلاحیت یا ارسال
                            رسمی خودکار ایجاد نمی‌شود.
                        </p>
                    </details>
                    <router-outlet (activate)="configure($event)"></router-outlet>
                </main>
                <button
                    *ngIf="navigationOpen"
                    class="layout-mask"
                    aria-label="بستن منو"
                    (click)="navigationOpen = false"
                ></button>
            </div>
        </div>`,
    styles: [
        `
            .demo-identity-blocker {
                position: fixed;
                inset: 0;
                z-index: 2000;
                display: grid;
                place-items: center;
                background: rgba(12, 24, 43, 0.65);
                padding: 1rem;
                direction: rtl;
            }
            .demo-identity-blocker section {
                max-width: 36rem;
                padding: 1.5rem;
                border-radius: 1rem;
                background: var(--loan-surface);
                color: var(--loan-text);
                line-height: 1.9;
            }
            .demo-ribbon {
                position: fixed;
                inset: 0 0 auto;
                height: 2.5rem;
                z-index: 1200;
                background: #fff0cd;
                color: #684b00;
                text-align: center;
                font-size: 0.8rem;
                padding: 0.4rem;
                overflow: auto;
            }
            .layout-topbar {
                top: 2.5rem;
            }
            .layout-sidebar {
                top: 8.5rem;
                height: calc(100vh - 9.5rem);
            }
            .layout-main-container {
                padding-top: 8.5rem;
            }
            .demo-persona {
                margin-inline-start: auto;
                display: flex;
                gap: 0.6rem;
                align-items: center;
                color: var(--loan-text);
                font-size: 0.85rem;
            }
            .demo-persona select {
                background: var(--loan-surface);
                color: var(--loan-text);
                border: 1px solid var(--loan-line);
                padding: 0.5rem;
                border-radius: 0.5rem;
            }
            .layout-sidebar nav a {
                display: block;
                padding: 0.65rem 0.8rem;
                color: var(--loan-muted);
                border-radius: 0.4rem;
            }
            .layout-sidebar nav a:hover,
            .demo-active {
                background: var(--loan-subtle);
                color: var(--loan-primary) !important;
            }
            .demo-guide {
                margin-bottom: 1rem;
                padding: 0.8rem 1rem;
                border: 1px solid var(--loan-line);
                border-radius: 0.7rem;
                background: var(--loan-surface);
                color: var(--loan-muted);
            }
            .demo-guide summary {
                cursor: pointer;
            }
            .layout-mask {
                border: 0;
            }
            /* Scope layout geometry so legacy RTL/Sakai selectors cannot cover content. */
            .demo-layout .layout-topbar {
                top: 2.5rem;
                z-index: 1100;
            }
            .demo-layout .layout-sidebar {
                top: 8.5rem;
                right: 1rem;
                left: auto;
                height: calc(100vh - 9.5rem);
            }
            .demo-layout .layout-main-container {
                margin: 0;
                padding: 8.5rem 21rem 1.5rem 2rem;
            }
            @media (min-width: 992px) {
                .demo-layout .demo-nav-toggle {
                    display: none;
                }
            }
            @media (max-width: 991px) {
                .demo-layout .layout-main-container {
                    margin: 0;
                    padding: 8.5rem 1rem 1rem;
                }
                .demo-layout .layout-sidebar {
                    width: min(20rem, 88vw);
                    transform: translateX(calc(100% + 2rem));
                }
                .demo-layout.layout-mobile-active .layout-sidebar {
                    transform: translateX(0);
                }
                .demo-layout .layout-mask {
                    top: 8.5rem;
                    height: calc(100vh - 8.5rem);
                }
            }
            @media (max-width: 600px) {
                .demo-layout .layout-topbar {
                    display: grid;
                    grid-template-columns: 2.75rem 2.75rem minmax(0, 1fr) 2.75rem;
                    gap: 0.35rem;
                }
                .demo-layout .layout-topbar-logo {
                    order: 0 !important;
                    position: static !important;
                    transform: none !important;
                    width: 2.75rem !important;
                    margin: 0 !important;
                }
                .demo-layout .layout-topbar-button {
                    flex-shrink: 0;
                    width: 2.75rem;
                    height: 2.75rem;
                    margin: 0;
                    background: var(--loan-surface);
                    color: var(--loan-primary);
                    border: 1px solid var(--loan-line);
                }
                .demo-layout .demo-persona {
                    margin: 0;
                    min-width: 0;
                    width: 100%;
                }
                .demo-layout .demo-persona select {
                    width: 100%;
                    max-width: none;
                }
                .demo-brand-title {
                    display: none;
                }
                .layout-topbar {
                    gap: 0.4rem;
                    padding-inline: 0.5rem;
                }
                .demo-persona {
                    display: block;
                }
                .demo-persona select {
                    display: block;
                    max-width: 13rem;
                }
                .demo-ribbon {
                    line-height: 1.1;
                    padding: 0.3rem;
                }
                .layout-main-container {
                    padding-inline: 0.8rem;
                }
            }
        `,
    ],
})
export class DemoShellComponent implements OnInit, DoCheck {
    @ViewChild('restoreIdentity') set restoreFocus(element: ElementRef<HTMLButtonElement> | undefined) {
        if (element) queueMicrotask(() => element.nativeElement.focus());
    }
    async restorePersona() {
        const previous = this.session.current.value?.persona;
        if (!previous) return;
        this.switching = true;
        try {
            await this.session.select(previous);
            this.persona = previous;
            this.session.identityChange.blocked = false;
        } catch {
            this.error = 'بازگشت هویت تأیید نشد؛ فرم حفظ شده است و درخواست تازه ارسال نمی‌شود.';
        } finally {
            this.switching = false;
        }
    }
    private active: any;
    private selectedId = '';
    people: { id: string; label: string }[] = [];
    persona = '';
    switching = false;
    navigationOpen = false;
    error = '';
    constructor(
        public session: DemoSession,
        public theme: EnterpriseThemeService,
        private router: Router,
        private edits: UnsavedChanges,
    ) {}
    async ngOnInit() {
        const openedAtHome = location.pathname === '/';
        this.session.personas().subscribe({
            next: (r) => (this.people = r.items),
            error: () => (this.error = 'سرور دمو در دسترس نیست؛ فرمان شروع را اجرا کنید.'),
        });
        const s = await this.session.refresh();
        this.persona = s?.persona ?? '';
        if (s && openedAtHome) await this.router.navigateByUrl(s.defaultPath);
    }
    async switchPersona() {
        if (!this.persona) return;
        if (!(await this.edits.canLeave())) {
            this.persona = this.session.current.value?.persona ?? '';
            return;
        }
        this.switching = true;
        this.error = '';
        try {
            const s = await this.session.select(this.persona);
            await this.router.navigateByUrl('/demo-switch', { skipLocationChange: true });
            await this.router.navigateByUrl(s.defaultPath);
        } catch {
            this.error = 'تغییر شخصیت ممکن نیست؛ سرور محلی و session را بررسی کنید.';
        } finally {
            this.switching = false;
        }
    }
    ngDoCheck() {
        const s = this.session.current.value,
            c = this.active;
        if (c?.selected?.id && c.selected.id !== this.selectedId && 'policyId' in c) {
            this.selectedId = c.selected.id;
            const policy = s?.policies?.[c.selected.loanTypeRef];
            if (policy) {
                c.policyId = policy.id;
                c.policyRevision = policy.revision;
            }
            c.invitationReference = 'LOCAL-DEMO-INVITATION-' + s?.personRef + '-' + c.selected.loanTypeRef;
        }
    }
    configure(c: any) {
        this.active = c;
        this.selectedId = '';
        const s = this.session.current.value;
        if (!s) return;
        if ('view' in c) c.view = s.audience;
        if ('diagnosticsAllowed' in c) c.diagnosticsAllowed = s.persona === 'administrator';
        if ('syntheticContext' in c) c.syntheticContext = true;
        if ('referenceAdministration' in c) c.referenceAdministration = s.persona === 'administrator';
        if ('documentTypeTitles' in c)
            c.documentTypeTitles = {
                DEMO_IDENTITY: 'مدرک هویتی نمونه',
                DEMO_DEED: 'سند ملک نمونه',
                DEMO_VALUATION: 'گزارش ارزیابی نمونه',
                DEMO_MORTGAGE: 'مدرک رهن نمونه',
            };
        if ('loanTypeTitles' in c) c.loanTypeTitles = s.loanTypes ?? {};
        if ('navigationTitle' in c) c.navigationTitle = 'خدمات محلی شخصیت دمو';
        if (c.input?.beneficiary && s.subject) {
            c.input.employeeRef = s.subject.employeeRef;
            c.input.beneficiary = { kind: s.subject.beneficiaryKind, ref: s.subject.beneficiaryRef };
            c.input.loanTypeRef = s.loanTypeId;
            c.input.calculationDate = new Date().toISOString().slice(0, 10);
            c.input.notes = '';
        }
        if ('policyId' in c) {
            c.policyId = s.policyId;
            c.policyRevision = s.policyRevision;
            c.invitationReference = 'LOCAL-DEMO-INVITATION-' + s.personRef;
            c.candidateReference = '';
        }
    }
}

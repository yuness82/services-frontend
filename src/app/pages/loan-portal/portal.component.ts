import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { DialogModule } from 'primeng/dialog';
import { ProgressBarModule } from 'primeng/progressbar';
import { SkeletonModule } from 'primeng/skeleton';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { EmployeeProfileComponent } from '../../foundation/ui/employee-profile.component';
import { JalaliDateInputComponent } from '../../foundation/ui/jalali-date-input.component';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { ApplicationPeople, PERSONNEL_PRESENTATION } from '../../foundation/ui/personnel-presentation';
import { PersianTimestampPipe, jalaliDateOnly } from '../../foundation/ui/persian-presentation';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { ApplicationDraftClient, DraftView } from '../application-drafts/application-draft.component';
import type { CreateDraftInput } from '../application-drafts/create-draft.component';
import { JourneyClient, JourneyCommand } from '../application-journey/journey.client';
import { PortalClient } from './portal.client';

export type PortalSection =
    | 'overview'
    | 'applications'
    | 'scoring'
    | 'installments'
    | 'available'
    | 'notifications'
    | 'history'
    | 'tools';

@Component({
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        ButtonModule,
        ChartModule,
        DialogModule,
        ProgressBarModule,
        SkeletonModule,
        ReferenceUiModule,
        PageFrameComponent,
        JalaliDateInputComponent,
        EmployeeProfileComponent,
        PersianTimestampPipe,
    ],
    templateUrl: './portal.component.html',
    styleUrls: [
        '../../foundation/ui/application-workspace.scss',
        '../../foundation/ui/admin-workspace.scss',
        './portal.component.scss',
    ],
})
export class PortalComponent implements OnInit {
    readonly sections: { id: PortalSection; label: string; icon: string }[] = [
        { id: 'overview', label: 'نمای کلی', icon: 'pi pi-home' },
        { id: 'applications', label: 'درخواست‌های من', icon: 'pi pi-inbox' },
        { id: 'scoring', label: 'امتیاز و رتبه من', icon: 'pi pi-chart-bar' },
        { id: 'installments', label: 'اقساط و تعهدات', icon: 'pi pi-wallet' },
        { id: 'available', label: 'تسهیلات قابل دریافت', icon: 'pi pi-th-large' },
        { id: 'notifications', label: 'اعلان‌ها', icon: 'pi pi-bell' },
        { id: 'history', label: 'سوابق، مدارک و گواهی', icon: 'pi pi-folder-open' },
        { id: 'tools', label: 'ابزارهای هوشمند', icon: 'pi pi-calculator' },
    ];

    readonly workflowStages = [
        { key: 'submitted', label: 'ثبت درخواست' },
        { key: 'waiting_review', label: 'بررسی اولیه' },
        { key: 'under_review', label: 'ارزیابی کارشناسی' },
        { key: 'approved', label: 'تأیید مدیریت' },
        { key: 'paid', label: 'پرداخت / فعال' },
    ];

    activeSection: PortalSection = 'overview';
    loading = true;
    busy = false;
    error = '';
    success = '';
    data: any = null;

    // Chart states & interactive filters
    trendRange: '6m' | '12m' | 'all' = '12m';
    paymentBarMetric: 'count' | 'amount' = 'count';
    compareChartMetric: 'amount' | 'duration' | 'rate' = 'amount';

    portfolioChartData: any = null;
    portfolioChartOptions: any = null;
    trendChartData: any = null;
    trendChartOptions: any = null;
    paymentBarData: any = null;
    paymentBarOptions: any = null;
    scoringParamChartData: any = null;
    scoringParamChartOptions: any = null;
    loanCompareChartData: any = null;
    loanCompareChartOptions: any = null;

    // Filters
    appSearch = '';
    appStatusFilter = '';

    // Simulator
    simForm = { principal: 100000000, annualRate: 4, months: 36, method: 'ANNUITY' };
    simResult: any = null;

    // Capacity Calculator & Financial Health
    capForm = { monthlySalary: 150000000, months: 60, annualRate: 4 };
    capResult: any = null;

    // Comparison
    compareIds: string[] = [];
    comparePrincipal = 100000000;
    compareMonths = 36;
    compareResults: any[] = [];

    // Certificate Request
    certForm = { requestType: 'balance_certificate', loanRef: '', notes: '' };
    readonly certTypes = [
        { label: 'گواهی مانده بدهی', value: 'balance_certificate' },
        { label: 'گواهی تسویه وام', value: 'settlement_certificate' },
        { label: 'صورت‌حساب پرداخت‌ها', value: 'payment_statement' },
        { label: 'جدول بازپرداخت', value: 'repayment_statement' },
    ];

    // Feedback
    feedbackForm = { category: 'general', rating: 5, loanRef: '', comment: '' };
    readonly feedbackCategories = [
        { label: 'تجربه کلی سامانه', value: 'general' },
        { label: 'فرآیند ثبت درخواست', value: 'application_process' },
        { label: 'زمان رسیدگی', value: 'processing_time' },
        { label: 'کیفیت خدمات', value: 'service_quality' },
        { label: 'پشتیبانی', value: 'support' },
    ];

    private readonly numFmt = new Intl.NumberFormat('fa-IR');
    private readonly personnel = inject(PERSONNEL_PRESENTATION, { optional: true });
    private readonly draftClient = inject(ApplicationDraftClient);
    private readonly journeyClient = inject(JourneyClient);

    // New Loan Request Modal state
    requestModalOpen = false;
    requestModalLoading = false;
    requestTypesLoading = false;
    requestModalError = '';
    requestLoanTypes: { id: string; code: string; title: string }[] = [];
    requestPeople: ApplicationPeople | null = null;
    selectedAvailableLoan: any = null;
    createdDraft: DraftView | null = null;
    createdJourneyId: string | null = null;
    pendingDraft: { operationId: string; body: CreateDraftInput } | null = null;
    pendingJourney: JourneyCommand | null = null;
    requestInput: CreateDraftInput = {
        initiationChannel: 'employee',
        employeeRef: '',
        beneficiary: { kind: 'employee', ref: '' },
        loanTypeRef: '',
        calculationDate: '',
        notes: '',
    };
    readonly beneficiaryChoices = [
        { value: 'employee', label: 'خود کارمند' },
        { value: 'dependent', label: 'وابسته / مستمری‌بگیر' },
    ];

    get requestLoanTypeChoices() {
        return [
            { value: '', label: 'انتخاب کنید' },
            ...this.requestLoanTypes.map((t) => ({ value: t.id, label: t.title })),
        ];
    }

    constructor(
        private readonly client: PortalClient,
        private readonly router: Router,
    ) {}

    ngOnInit(): void {
        this.loadDashboard();
    }

    trackBySection(_: number, item: { id: PortalSection }): string {
        return item.id;
    }

    trackById(index: number, item: any): string | number {
        return item?.id ?? index;
    }

    trackByIndex(index: number): number {
        return index;
    }

    loadDashboard() {
        this.loading = true;
        this.error = '';
        this.client.dashboard().subscribe({
            next: (d) => {
                this.data = d;
                this.loading = false;
                this.rebuildAllCharts();
            },
            error: (e) => {
                this.loading = false;
                this.error = apiErrorMessages(e).join(' ') || 'خطا در دریافت اطلاعات داشبورد شخصی.';
            },
        });
    }

    private rebuildAllCharts() {
        this.buildPortfolioChart();
        this.buildTrendChart();
        this.buildPaymentBarChart();
        this.buildScoringParamChart();
        this.buildLoanCompareChart();
    }

    private buildPortfolioChart() {
        const o = this.data?.overview;
        if (!o) {
            this.portfolioChartData = null;
            return;
        }
        const total = (o.activeLoans || 0) + (o.settledLoans || 0) + (o.pendingApplications || 0);
        if (total === 0) {
            this.portfolioChartData = null;
            return;
        }
        this.portfolioChartData = {
            labels: ['وام‌های فعال', 'وام‌های تسویه‌شده', 'درخواست‌های در جریان'],
            datasets: [
                {
                    data: [o.activeLoans || 0, o.settledLoans || 0, o.pendingApplications || 0],
                    backgroundColor: ['#0d9488', '#16a34a', '#1d4ed8'],
                    hoverBackgroundColor: ['#0f766e', '#15803d', '#1e40af'],
                    borderWidth: 2,
                    borderColor: '#ffffff',
                },
            ],
        };
        this.portfolioChartOptions = {
            cutout: '68%',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', rtl: true, labels: { font: { family: 'Vazirmatn, Tahoma, sans-serif' } } },
            },
        };
    }

    setTrendRange(range: '6m' | '12m' | 'all') {
        this.trendRange = range;
        this.buildTrendChart();
    }

    private buildTrendChart() {
        const rawSeries: any[] = this.data?.installments?.monthlySeries || [];
        if (!rawSeries.length) {
            this.trendChartData = null;
            return;
        }
        const sliced =
            this.trendRange === '6m'
                ? rawSeries.slice(-6)
                : this.trendRange === '12m'
                  ? rawSeries.slice(-12)
                  : rawSeries;

        this.trendChartData = {
            labels: sliced.map((s) => this.jalali(`${s.month}-01`).slice(0, 7)),
            datasets: [
                {
                    label: 'مبلغ سررسید ماهانه',
                    data: sliced.map((s) => s.dueAmount),
                    borderColor: '#0f2d4a',
                    backgroundColor: 'rgba(15, 45, 74, 0.1)',
                    fill: true,
                    tension: 0.35,
                },
                {
                    label: 'مبلغ پرداخت‌شده',
                    data: sliced.map((s) => s.paidAmount),
                    borderColor: '#0d9488',
                    backgroundColor: 'rgba(13, 148, 136, 0.14)',
                    fill: true,
                    tension: 0.35,
                },
                {
                    label: 'تعهدات آتی',
                    data: sliced.map((s) => s.upcomingAmount),
                    borderColor: '#d97706',
                    borderDash: [5, 4],
                    fill: false,
                    tension: 0.3,
                },
            ],
        };
        this.trendChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', rtl: true },
            },
            scales: {
                y: { beginAtZero: true },
            },
        };
    }

    setPaymentBarMetric(m: 'count' | 'amount') {
        this.paymentBarMetric = m;
        this.buildPaymentBarChart();
    }

    private buildPaymentBarChart() {
        const rawSeries: any[] = (this.data?.installments?.monthlySeries || []).slice(-12);
        if (!rawSeries.length) {
            this.paymentBarData = null;
            return;
        }
        const labels = rawSeries.map((s) => this.jalali(`${s.month}-01`).slice(0, 7));
        this.paymentBarData =
            this.paymentBarMetric === 'count'
                ? {
                      labels,
                      datasets: [
                          { label: 'اقساط پرداخت‌شده', data: rawSeries.map((s) => s.paidCount), backgroundColor: '#16a34a', borderRadius: 6 },
                          { label: 'اقساط معوق', data: rawSeries.map((s) => s.overdueCount), backgroundColor: '#dc2626', borderRadius: 6 },
                      ],
                  }
                : {
                      labels,
                      datasets: [
                          { label: 'مبلغ پرداختی (ریال)', data: rawSeries.map((s) => s.paidAmount), backgroundColor: '#1d4ed8', borderRadius: 6 },
                          { label: 'مبلغ سررسید آتی (ریال)', data: rawSeries.map((s) => s.upcomingAmount), backgroundColor: '#d97706', borderRadius: 6 },
                      ],
                  };
        this.paymentBarOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', rtl: true } },
            scales: { y: { beginAtZero: true } },
        };
    }

    private buildScoringParamChart() {
        const firstScore = this.data?.scoring?.[0];
        const params: any[] = firstScore?.parameterDetails || [];
        if (!params.length) {
            this.scoringParamChartData = null;
            return;
        }
        this.scoringParamChartData = {
            labels: params.map((p) => p.variableTitle),
            datasets: [
                {
                    label: 'سهم امتیاز در نمره کل',
                    data: params.map((p) => Number(p.weightedScore || 0)),
                    backgroundColor: '#0d9488',
                    borderRadius: 6,
                },
            ],
        };
        this.scoringParamChartOptions = {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { x: { beginAtZero: true } },
        };
    }

    setCompareMetric(m: 'amount' | 'duration' | 'rate') {
        this.compareChartMetric = m;
        this.buildLoanCompareChart();
    }

    private buildLoanCompareChart() {
        const loans: any[] = (this.data?.availableLoans || []).slice(0, 8);
        if (!loans.length) {
            this.loanCompareChartData = null;
            return;
        }
        const label =
            this.compareChartMetric === 'amount'
                ? 'حداکثر مبلغ (ریال)'
                : this.compareChartMetric === 'duration'
                  ? 'مدت بازپرداخت (ماه)'
                  : 'نرخ سود (%)';
        const values = loans.map((l) =>
            this.compareChartMetric === 'amount'
                ? Number(l.maximumAmount || 0)
                : this.compareChartMetric === 'duration'
                  ? Number(l.repaymentDuration || 0)
                  : Number(l.interestRate || 0),
        );
        this.loanCompareChartData = {
            labels: loans.map((l) => l.title),
            datasets: [{ label, data: values, backgroundColor: '#1d4ed8', borderRadius: 6 }],
        };
        this.loanCompareChartOptions = {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', rtl: true } },
            scales: { x: { beginAtZero: true } },
        };
    }

    loanProgressPercent(l: any): number {
        const total = Number(l.paidAmount || 0) + Number(l.remainingBalance || 0);
        if (total <= 0) return l.status === 'settled' ? 100 : 0;
        return Math.min(100, Math.round((Number(l.paidAmount || 0) / total) * 100));
    }

    gaugeOffset(score: unknown): number {
        const pct = Math.min(100, Math.max(0, Number(score || 0)));
        const circumference = 2 * Math.PI * 48;
        return circumference - (pct / 100) * circumference;
    }

    stageIndex(status: string): number {
        const idx = this.workflowStages.findIndex((s) => s.key === status);
        if (idx >= 0) return idx;
        if (status === 'draft' || status === 'correction_required') return 0;
        return 1;
    }

    get totalPortfolioItems(): number {
        const o = this.data?.overview;
        if (!o) return 0;
        return (o.activeLoans || 0) + (o.settledLoans || 0) + (o.pendingApplications || 0);
    }

    get estimatedInstallmentRatio(): number | null {
        const salary = Number(this.capForm.monthlySalary || 0);
        const monthly = Number(this.data?.installments?.totals?.monthlyInstallmentAmount || 0);
        if (salary <= 0) return null;
        return Math.min(100, Math.round((monthly / salary) * 100));
    }

    money(val: unknown): string {
        const n = Number(val || 0);
        return `${this.numFmt.format(Number.isFinite(n) ? n : 0)} ریال`;
    }

    jalali(iso?: string): string {
        return iso ? jalaliDateOnly(iso) : '—';
    }

    goSection(s: PortalSection) {
        this.activeSection = s;
    }

    navigate(path: string) {
        this.router.navigateByUrl(path);
    }

    get filteredApplications(): any[] {
        const list = this.data?.applications || [];
        const q = this.appSearch.trim().toLowerCase();
        return list.filter(
            (a: any) =>
                (!this.appStatusFilter || a.normalizedStatus === this.appStatusFilter) &&
                (!q || String(a.applicationNumber).toLowerCase().includes(q) || String(a.loanTypeTitle).toLowerCase().includes(q)),
        );
    }

    get unreadNotificationCount(): number {
        return (this.data?.notifications || []).filter((n: any) => !n.read).length;
    }

    markRead(n: any) {
        this.client.markNotificationRead(n.key).subscribe({
            next: () => (n.read = true),
            error: () => {},
        });
    }

    markAllRead() {
        const keys = (this.data?.notifications || []).filter((n: any) => !n.read).map((n: any) => n.key);
        if (!keys.length) return;
        this.client.markAllNotificationsRead(keys).subscribe({
            next: () => {
                for (const n of this.data.notifications) n.read = true;
            },
            error: () => {},
        });
    }

    runSimulation() {
        this.busy = true;
        this.error = '';
        this.client.simulate(this.simForm).subscribe({
            next: (r) => {
                this.busy = false;
                this.simResult = r;
            },
            error: (e) => {
                this.busy = false;
                this.error = apiErrorMessages(e).join(' ');
            },
        });
    }

    runCapacity() {
        this.busy = true;
        this.error = '';
        this.client.calculateCapacity(this.capForm).subscribe({
            next: (r) => {
                this.busy = false;
                this.capResult = r;
            },
            error: (e) => {
                this.busy = false;
                this.error = apiErrorMessages(e).join(' ');
            },
        });
    }

    runCompare() {
        this.busy = true;
        this.client.compare({ loanTypeIds: this.compareIds, principal: this.comparePrincipal, months: this.compareMonths }).subscribe({
            next: (r) => {
                this.busy = false;
                this.compareResults = r || [];
            },
            error: (e) => {
                this.busy = false;
                this.error = apiErrorMessages(e).join(' ');
            },
        });
    }

    requestCertificate(type?: string) {
        if (type) this.certForm.requestType = type;
        this.busy = true;
        this.error = '';
        this.client.createCertificate(this.certForm).subscribe({
            next: () => {
                this.busy = false;
                this.success = 'درخواست گواهی با موفقیت ثبت و صادر شد.';
                this.certForm.notes = '';
                this.loadDashboard();
            },
            error: (e) => {
                this.busy = false;
                this.error = apiErrorMessages(e).join(' ');
            },
        });
    }

    sendFeedback() {
        this.busy = true;
        this.error = '';
        this.client.submitFeedback(this.feedbackForm).subscribe({
            next: () => {
                this.busy = false;
                this.success = 'بازخورد شما با موفقیت ثبت شد.';
                this.feedbackForm.comment = '';
                this.loadDashboard();
            },
            error: (e) => {
                this.busy = false;
                this.error = apiErrorMessages(e).join(' ');
            },
        });
    }

    openNewRequestModal(loan?: any) {
        this.selectedAvailableLoan = loan ?? null;
        this.requestModalOpen = true;
        this.requestModalError = '';
        this.requestModalLoading = false;
        this.createdDraft = null;
        this.createdJourneyId = null;
        this.pendingDraft = null;
        this.pendingJourney = null;
        this.requestInput = {
            initiationChannel: 'employee',
            employeeRef: this.requestPeople?.employee.personRef ?? '',
            beneficiary: this.requestPeople?.beneficiary
                ? { kind: 'dependent', ref: this.requestPeople.beneficiary.personRef }
                : { kind: 'employee', ref: this.requestPeople?.employee.personRef ?? '' },
            loanTypeRef: '',
            calculationDate: '',
            notes: '',
        };

        if (this.personnel) {
            this.personnel.own().subscribe({
                next: (people) => {
                    this.requestPeople = people;
                    this.requestInput.employeeRef = people?.employee.personRef ?? '';
                    this.requestInput.beneficiary = people?.beneficiary
                        ? { kind: 'dependent', ref: people.beneficiary.personRef }
                        : { kind: 'employee', ref: this.requestInput.employeeRef };
                },
                error: () => {
                    this.requestPeople = null;
                },
            });
        }

        this.loadModalLoanTypes();
    }

    loadModalLoanTypes() {
        this.requestTypesLoading = true;
        this.journeyClient.loanTypes('applicant').subscribe({
            next: (r) => {
                this.requestLoanTypes = r?.items || [];
                this.requestTypesLoading = false;
                if (this.selectedAvailableLoan && !this.requestInput.loanTypeRef) {
                    const match = this.requestLoanTypes.find(
                        (t) =>
                            t.id === this.selectedAvailableLoan.loanTypeId ||
                            t.id === this.selectedAvailableLoan.id ||
                            t.code === this.selectedAvailableLoan.code ||
                            t.title === this.selectedAvailableLoan.title,
                    );
                    if (match) {
                        this.requestInput.loanTypeRef = match.id;
                    }
                }
            },
            error: () => {
                this.requestLoanTypes = [];
                this.requestTypesLoading = false;
                this.requestModalError = 'دریافت فهرست انواع وام با خطا مواجه شد.';
            },
        });
    }

    submitNewRequestModal(valid: boolean) {
        if (!valid || this.requestModalLoading || this.pendingDraft || this.createdDraft) return;
        const body: CreateDraftInput = {
            ...this.requestInput,
            beneficiary: {
                ...this.requestInput.beneficiary,
                ref:
                    this.requestInput.beneficiary.kind === 'employee'
                        ? this.requestInput.employeeRef
                        : this.requestInput.beneficiary.ref,
            },
        };
        this.pendingDraft = { operationId: crypto.randomUUID(), body };
        this.sendPendingModalDraft();
    }

    sendPendingModalDraft() {
        if (!this.pendingDraft || this.requestModalLoading) return;
        this.requestModalLoading = true;
        this.requestModalError = '';
        this.draftClient.create(this.pendingDraft).subscribe({
            next: (result) => {
                this.createdDraft = result;
                this.pendingDraft = null;
                this.requestModalLoading = false;
            },
            error: (e: HttpErrorResponse) => {
                this.requestModalLoading = false;
                if (e.status === 400 || e.status === 409) {
                    this.pendingDraft = null;
                    this.requestModalError =
                        e.status === 409
                            ? 'عملیات یا پیش‌نویس متعارض است؛ پیش‌نویس موجود را از بخش پیش‌نویس‌ها پیگیری کنید.'
                            : 'ورودی معتبر نیست؛ نوع وام، مشخصات و تاریخ محاسبه را بررسی کنید.';
                } else {
                    this.requestModalError =
                        'ثبت درخواست تأیید نشد؛ لطفاً اتصال را بررسی کرده و دوباره تلاش کنید.';
                }
            },
        });
    }

    startModalJourney() {
        if (!this.createdDraft || this.requestModalLoading || this.pendingDraft) return;
        this.pendingJourney ??= {
            view: 'applicant',
            id: null,
            action: 'create',
            key: crypto.randomUUID(),
            body: { draftId: this.createdDraft.id, expectedDraftRevision: this.createdDraft.revision },
        };
        this.requestModalLoading = true;
        this.requestModalError = '';
        this.journeyClient.execute(this.pendingJourney).subscribe({
            next: (result) => {
                this.pendingJourney = null;
                this.requestModalLoading = false;
                this.createdJourneyId = result.id;
                this.requestModalOpen = false;
                this.success = 'درخواست وام با موفقیت ثبت و به گردش کار ارسال شد.';
                this.loadDashboard();
            },
            error: (e: HttpErrorResponse) => {
                this.requestModalLoading = false;
                if (e.status >= 400 && e.status < 500) {
                    this.pendingJourney = null;
                    this.requestModalError =
                        e.status === 409
                            ? 'گردش این پیش‌نویس یا نسخه آن تغییر کرده است.'
                            : 'اختیار یا ورودی شروع گردش تأیید نشد؛ پیش‌نویس ذخیره‌شده حفظ شده است.';
                } else {
                    this.requestModalError = 'نتیجه شروع گردش نامشخص است؛ دوباره تلاش کنید.';
                }
            },
        });
    }

    closeNewRequestModal(refresh = false) {
        this.requestModalOpen = false;
        if (refresh) {
            this.success = 'پیش‌نویس درخواست با موفقیت ذخیره شد.';
            this.loadDashboard();
        }
    }
}

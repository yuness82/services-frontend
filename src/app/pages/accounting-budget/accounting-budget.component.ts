import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TabViewModule } from 'primeng/tabview';
import { Subscription } from 'rxjs';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { JalaliDateInputComponent } from '../../foundation/ui/jalali-date-input.component';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { jalaliDateOnly } from '../../foundation/ui/persian-presentation';
import {
    AccountingBudgetClient,
    BUDGET_NAV_TABS,
    BudgetNavTab,
    formatReportCell,
    reportColumnKeys,
    reportColumnLabel,
} from './accounting-budget.client';

const TAB_INDEX: Record<string, number> = {
    balances: 0,
    ledger: 1,
    'fiscal-years': 2,
    reports: 3,
};

@Component({
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        ChartModule,
        DialogModule,
        DropdownModule,
        InputNumberModule,
        InputTextModule,
        TableModule,
        TabViewModule,
        PageFrameComponent,
        JalaliDateInputComponent,
    ],
    templateUrl: './accounting-budget.component.html',
    styleUrls: ['../../foundation/ui/admin-workspace.scss', './accounting-budget.component.scss'],
})
export class AccountingBudgetComponent implements OnInit, OnDestroy {
    activeTab = 0;
    loading = false;
    busy = false;
    error = '';
    notice = '';

    headings: any[] = [];
    fiscalYears: any[] = [];
    loanTypes: any[] = [];
    budgets: any[] = [];
    revisions: any[] = [];
    balancesSummary: any = null;
    balanceHeads: any[] = [];
    headsTotal = 0;
    headsPage = 1;
    headsLimit = 10;
    headsSearch = '';

    ledgerItems: any[] = [];
    ledgerTotal = 0;
    ledgerPage = 1;
    ledgerLimit = 10;
    ledgerSearch = '';

    fiscalPagedItems: any[] = [];
    fiscalTotal = 0;
    fiscalPage = 1;
    fiscalLimit = 10;
    fiscalSearch = '';

    reportRows: any[] = [];
    reportColumns: string[] = [];
    reportTotal = 0;
    reportPage = 1;
    reportLimit = 10;
    reportSearch = '';

    private readonly searchTimers = new Map<string, any>();

    selectedFiscalYearId = '';
    selectedAccountTypeId = '';
    selectedTransactionType = '';
    selectedReportType = 'budget';

    budgetChartData: any = null;
    categoryChartData: any = null;

    budgetDialogVisible = false;
    budgetForm = {
        accountHeadingId: null as number | null,
        fiscalYearId: '',
        initialBudget: 0,
        controlMode: 'mandatory',
        reusableRepayments: false,
        description: '',
        autoApprove: true,
    };

    revisionDialogVisible = false;
    revisionForm = {
        budgetId: '',
        modificationType: 'INCREASE',
        amount: 0,
        targetBudgetId: '',
        reason: '',
        autoApprove: true,
    };

    manualLedgerDialogVisible = false;
    manualLedgerForm = {
        accountHeadingId: null as number | null,
        transactionType: 'OPENING_BALANCE',
        direction: 'CREDIT',
        amount: 0,
        transactionDate: new Date().toISOString().slice(0, 10),
        description: '',
    };

    fiscalDialogVisible = false;
    fiscalForm = {
        code: '',
        title: '',
        startDate: '',
        endDate: '',
        isCurrent: true,
    };

    closeFiscalDialogVisible = false;
    closeFiscalTarget: any = null;
    closeFiscalForm = {
        lock: false,
        nextCode: '',
        nextTitle: '',
        nextStartDate: '',
        nextEndDate: '',
        carryForwardBudgets: true,
        carryForwardBalances: true,
    };

    readonly accountTypeOptions = [
        { label: 'همه سرفصل‌ها', value: '' },
        { label: 'مبلغ قابل پرداخت', value: '50107' },
        { label: 'درآمد سال‌های آتی', value: '50108' },
        { label: 'بدهی وام', value: '50109' },
        { label: 'بیمه وام', value: '50110' },
        { label: 'بستانکاران', value: '50111' },
    ];

    readonly controlModeOptions = [
        { label: 'کنترل الزامی (مسدودسازی در صورت کسری)', value: 'mandatory' },
        { label: 'هشدار فقط (اجازه ثبت با هشدار)', value: 'warning' },
        { label: 'غیرفعال', value: 'disabled' },
    ];

    readonly modificationTypeOptions = [
        { label: 'افزایش بودجه', value: 'INCREASE' },
        { label: 'کاهش بودجه', value: 'DECREASE' },
        { label: 'جابه‌جایی بین سرفصل‌ها', value: 'TRANSFER_OUT' },
    ];

    readonly manualDocTypeOptions = [
        { label: 'مانده افتتاحیه', value: 'OPENING_BALANCE' },
        { label: 'تعدیل مالی', value: 'ADJUSTMENT' },
    ];

    readonly manualDirectionOptions = [
        { label: 'بستانکار', value: 'CREDIT' },
        { label: 'بدهکار', value: 'DEBIT' },
    ];

    headingOptions: { label: string; value: number }[] = [];

    readonly reportTypeOptions = [
        { label: '۱. گزارش بودجه سرفصل‌ها', value: 'budget' },
        { label: '۲. گزارش مصرف بودجه', value: 'consumption' },
        { label: '۳. گزارش پرداخت تسهیلات', value: 'disbursement' },
        { label: '۴. گزارش بازپرداخت اصل وام', value: 'principal' },
        { label: '۵. گزارش وصول سود و کارمزد', value: 'interest' },
        { label: '۶. گزارش تراکنش‌های بیمه وام', value: 'insurance' },
        { label: '۷. گزارش درآمد سال‌های آتی', value: 'future-revenue' },
        { label: '۸. گزارش مانده بستانکاران', value: 'creditors' },
        { label: '۹. دفتر کل تراکنش‌های سرفصل', value: 'ledger' },
        { label: '۱۰. گزارش مقایسه سنوات مالی', value: 'fiscal-comparison' },
        { label: '۱۱. گزارش تعهدات باز', value: 'commitments' },
        { label: '۱۲. گزارش انحراف بودجه', value: 'variance' },
    ];

    readonly transactionTypeOptions = [
        { label: 'همه تراکنش‌ها', value: '' },
        { label: 'پرداخت تسهیلات', value: 'LOAN_DISBURSEMENT' },
        { label: 'بازپرداخت اصل', value: 'PRINCIPAL_REPAYMENT' },
        { label: 'وصول سود و کارمزد', value: 'INTEREST_REPAYMENT' },
        { label: 'پرداخت بیمه', value: 'INSURANCE_PAYMENT' },
        { label: 'وصول بیمه', value: 'INSURANCE_COLLECTION' },
        { label: 'تعدیل مالی', value: 'ADJUSTMENT' },
        { label: 'سند برگشتی', value: 'REVERSAL' },
        { label: 'مانده افتتاحیه', value: 'OPENING_BALANCE' },
    ];

    readonly navTabs = BUDGET_NAV_TABS;
    readonly reportColumnKeys = reportColumnKeys;
    readonly reportColumnLabel = reportColumnLabel;
    readonly formatReportCell = formatReportCell;

    private readonly subs = new Subscription();
    private readonly numFmt = new Intl.NumberFormat('fa-IR');

    constructor(
        private readonly client: AccountingBudgetClient,
        private readonly route: ActivatedRoute,
        private readonly router: Router,
    ) {}

    ngOnInit(): void {
        this.subs.add(
            this.route.paramMap.subscribe((pm) => {
                const tab = pm.get('tab') ?? '';
                if (tab in TAB_INDEX) {
                    this.activeTab = TAB_INDEX[tab];
                }
            }),
        );
        this.loadAll();
    }

    ngOnDestroy(): void {
        this.subs.unsubscribe();
        this.searchTimers.forEach((timer) => clearTimeout(timer));
        this.searchTimers.clear();
    }

    trackByTab(_: number, item: BudgetNavTab): string {
        return item.route;
    }

    trackById(_: number, item: any): string | number {
        return item?.id ?? _;
    }

    trackByKey(_: number, key: string): string {
        return key;
    }

    formatNumber(n: unknown): string {
        return this.numFmt.format(Number(n ?? 0));
    }

    formatDate(iso: string | null | undefined): string {
        return iso ? jalaliDateOnly(iso) : '-';
    }

    headingLabel(h: any): string {
        const parts = [h.accountTypeName, h.accountCodeName ? `${h.accountCode ?? ''} (${h.accountCodeName})` : ''];
        if (h.loanTypeName) parts.push(h.loanTypeName);
        if (h.personalNo) parts.push(`پرسنلی ${h.personalNo}`);
        return parts.filter(Boolean).join(' · ');
    }

    // headingOptions is computed once in loadAll() to avoid infinite CD loops in p-dropdown

    statusLabel(status: string): string {
        return (
            {
                open: 'باز',
                closed: 'بسته',
                locked: 'قفل‌شده',
                draft: 'پیش‌نویس',
                pending: 'در انتظار تأیید',
                approved: 'مصوب',
                rejected: 'ردشده',
                posted: 'ثبت قطعی',
                reversed: 'برگشت‌خورده',
            }[status] ?? status
        );
    }

    txTypeLabel(type: string): string {
        return this.transactionTypeOptions.find((t) => t.value === type)?.label ?? type;
    }

    modTypeLabel(type: string): string {
        return (
            {
                INITIAL: 'بودجه اولیه',
                INCREASE: 'افزایش بودجه',
                DECREASE: 'کاهش بودجه',
                TRANSFER_OUT: 'انتقال خروجی',
                TRANSFER_IN: 'انتقال ورودی',
                CARRY_FORWARD: 'انتقال از سال قبل',
            }[type] ?? type
        );
    }

    private explain(err: any): string {
        return (
            err?.error?.message ||
            apiErrorMessages(err).map((x) => x.message).join(' ') ||
            'خطا در ارتباط با سرور'
        );
    }

    loadAll(): void {
        this.loading = true;
        this.error = '';
        this.subs.add(
            this.client.options().subscribe({
                next: (opt) => {
                    this.headings = opt.headings ?? [];
                    this.headingOptions = this.headings.map((h) => ({ label: this.headingLabel(h), value: h.id }));
                    this.fiscalYears = opt.fiscalYears ?? [];
                    this.loanTypes = opt.loanTypes ?? [];
                    if (!this.selectedFiscalYearId && this.fiscalYears.length) {
                        const cur = this.fiscalYears.find((f) => f.isCurrent) ?? this.fiscalYears[0];
                        this.selectedFiscalYearId = cur.id;
                    }
                    this.refreshData();
                },
                error: (e) => {
                    this.error = this.explain(e);
                    this.loading = false;
                },
            }),
        );
    }

    refreshData(): void {
        this.loadHeads();
        this.loadLedger();
        this.loadFiscalYearsPaged();
        this.loadReport();
    }

    private debounceSearch(key: string, fn: () => void): void {
        const prev = this.searchTimers.get(key);
        if (prev) clearTimeout(prev);
        this.searchTimers.set(key, setTimeout(fn, 300));
    }

    onHeadsLazy(event: any): void {
        const rows = Number(event?.rows || 10);
        const first = Number(event?.first || 0);
        this.headsLimit = rows;
        this.headsPage = Math.floor(first / rows) + 1;
        this.loadHeads();
    }

    onHeadsSearchChange(): void {
        this.headsPage = 1;
        this.debounceSearch('heads', () => this.loadHeads());
    }

    loadHeads(): void {
        const params: Record<string, string> = {
            page: String(this.headsPage),
            limit: String(this.headsLimit),
        };
        if (this.selectedFiscalYearId) params['fiscalYearId'] = this.selectedFiscalYearId;
        if (this.selectedAccountTypeId) params['accountTypeId'] = this.selectedAccountTypeId;
        if (this.headsSearch.trim()) params['search'] = this.headsSearch.trim();

        this.loading = true;
        this.subs.add(
            this.client.getBalances(params).subscribe({
                next: (res: any) => {
                    this.balancesSummary = res.summary;
                    this.balanceHeads = res.heads ?? [];
                    this.headsTotal = res.headsTotal ?? this.balanceHeads.length;
                    this.buildCharts();
                    this.loading = false;
                },
                error: (e) => {
                    this.error = this.explain(e);
                    this.loading = false;
                },
            }),
        );
    }

    onLedgerLazy(event: any): void {
        const rows = Number(event?.rows || 10);
        const first = Number(event?.first || 0);
        this.ledgerLimit = rows;
        this.ledgerPage = Math.floor(first / rows) + 1;
        this.loadLedger();
    }

    onLedgerSearchChange(): void {
        this.ledgerPage = 1;
        this.debounceSearch('ledger', () => this.loadLedger());
    }

    loadLedger(): void {
        const params: Record<string, string> = {
            limit: String(this.ledgerLimit),
            page: String(this.ledgerPage),
        };
        if (this.selectedFiscalYearId) params['fiscalYearId'] = this.selectedFiscalYearId;
        if (this.selectedAccountTypeId) params['accountTypeId'] = this.selectedAccountTypeId;
        if (this.selectedTransactionType) params['transactionType'] = this.selectedTransactionType;
        if (this.ledgerSearch.trim()) params['search'] = this.ledgerSearch.trim();
        this.subs.add(
            this.client.listLedger(params).subscribe((res) => {
                this.ledgerItems = res.items ?? [];
                this.ledgerTotal = res.total ?? 0;
            }),
        );
    }

    onFiscalLazy(event: any): void {
        const rows = Number(event?.rows || 10);
        const first = Number(event?.first || 0);
        this.fiscalLimit = rows;
        this.fiscalPage = Math.floor(first / rows) + 1;
        this.loadFiscalYearsPaged();
    }

    onFiscalSearchChange(): void {
        this.fiscalPage = 1;
        this.debounceSearch('fiscal', () => this.loadFiscalYearsPaged());
    }

    loadFiscalYearsPaged(): void {
        const params: Record<string, string> = {
            page: String(this.fiscalPage),
            limit: String(this.fiscalLimit),
        };
        if (this.fiscalSearch.trim()) params['search'] = this.fiscalSearch.trim();
        this.subs.add(
            this.client.listFiscalYearsPaged(params).subscribe((res) => {
                this.fiscalPagedItems = res.items ?? [];
                this.fiscalTotal = res.total ?? 0;
            }),
        );
    }

    onReportLazy(event: any): void {
        const rows = Number(event?.rows || 10);
        const first = Number(event?.first || 0);
        this.reportLimit = rows;
        this.reportPage = Math.floor(first / rows) + 1;
        this.loadReport();
    }

    onReportSearchChange(): void {
        this.reportPage = 1;
        this.debounceSearch('report', () => this.loadReport());
    }

    loadReport(): void {
        const params: Record<string, string> = {
            page: String(this.reportPage),
            limit: String(this.reportLimit),
        };
        if (this.selectedFiscalYearId) params['fiscalYearId'] = this.selectedFiscalYearId;
        if (this.selectedAccountTypeId) params['accountTypeId'] = this.selectedAccountTypeId;
        if (this.reportSearch.trim()) params['search'] = this.reportSearch.trim();
        this.subs.add(
            this.client.getReport(this.selectedReportType, params).subscribe((res) => {
                this.reportRows = res?.rows ?? [];
                this.reportColumns = reportColumnKeys(this.reportRows);
                this.reportTotal = res?.total ?? this.reportRows.length;
            }),
        );
    }

    private buildCharts(): void {
        const top = this.balanceHeads.slice(0, 8);
        this.budgetChartData = {
            labels: top.map((h) => h.accountCodeName || h.accountTypeName || `#${h.accountHeadingId}`),
            datasets: [
                { label: 'پرداختی تسهیلات', data: top.map((h) => h.totalDisbursed), backgroundColor: '#0d9488' },
                { label: 'وصولی بازپرداخت', data: top.map((h) => h.totalRepaid), backgroundColor: '#3b82f6' },
            ],
        };
        const byCat = new Map<string, number>();
        for (const h of this.balanceHeads) {
            const k = h.accountTypeName || 'سایر';
            const turnover = (h.totalDisbursed || 0) + (h.totalRepaid || 0);
            byCat.set(k, (byCat.get(k) ?? 0) + turnover);
        }
        this.categoryChartData = {
            labels: Array.from(byCat.keys()),
            datasets: [
                {
                    data: Array.from(byCat.values()),
                    backgroundColor: ['#153e42', '#0d9488', '#3b82f6', '#f59e0b', '#6366f1'],
                },
            ],
        };
    }

    goToFundingSources(): void {
        void this.router.navigate(['/loan/accounting-budget/funding/overview']);
    }

    switchNavTab(tab: BudgetNavTab): void {
        if (tab.group === 'accounting') {
            this.activeTab = tab.tabIndex;
        } else {
            void this.router.navigate([tab.route]);
        }
    }

    openCreateBudget(): void {
        this.budgetForm = {
            accountHeadingId: this.headings[0]?.id ?? null,
            fiscalYearId: this.selectedFiscalYearId || this.fiscalYears[0]?.id || '',
            initialBudget: 0,
            controlMode: 'mandatory',
            reusableRepayments: false,
            description: '',
            autoApprove: true,
        };
        this.budgetDialogVisible = true;
    }

    saveBudget(): void {
        this.busy = true;
        this.error = '';
        this.notice = '';
        this.subs.add(
            this.client.createBudget(this.budgetForm).subscribe({
                next: () => {
                    this.busy = false;
                    this.budgetDialogVisible = false;
                    this.notice = 'بودجه سرفصل با موفقیت ثبت شد.';
                    this.refreshData();
                },
                error: (e) => {
                    this.busy = false;
                    this.error = this.explain(e);
                },
            }),
        );
    }

    approveBudget(id: string, approve: boolean): void {
        this.busy = true;
        this.subs.add(
            this.client.approveBudget(id, approve).subscribe({
                next: () => {
                    this.busy = false;
                    this.notice = approve ? 'بودجه تصویب شد.' : 'بودجه رد شد.';
                    this.refreshData();
                },
                error: (e) => {
                    this.busy = false;
                    this.error = this.explain(e);
                },
            }),
        );
    }

    openRevisionDialog(budgetId?: string): void {
        this.revisionForm = {
            budgetId: budgetId || '',
            modificationType: 'INCREASE',
            amount: 0,
            targetBudgetId: '',
            reason: '',
            autoApprove: true,
        };
        this.revisionDialogVisible = true;
    }

    saveRevision(): void {
        if (!this.revisionForm.budgetId) return;
        this.busy = true;
        this.error = '';
        this.subs.add(
            this.client.requestRevision(this.revisionForm.budgetId, this.revisionForm).subscribe({
                next: () => {
                    this.busy = false;
                    this.revisionDialogVisible = false;
                    this.notice = 'اصلاحیه بودجه با موفقیت ثبت شد.';
                    this.refreshData();
                },
                error: (e) => {
                    this.busy = false;
                    this.error = this.explain(e);
                },
            }),
        );
    }

    approveRevision(id: string, approve: boolean): void {
        this.busy = true;
        this.subs.add(
            this.client.approveRevision(id, approve).subscribe({
                next: () => {
                    this.busy = false;
                    this.refreshData();
                },
                error: (e) => {
                    this.busy = false;
                    this.error = this.explain(e);
                },
            }),
        );
    }

    saveManualLedger(): void {
        this.busy = true;
        this.error = '';
        this.subs.add(
            this.client.postManualEntry(this.manualLedgerForm).subscribe({
                next: () => {
                    this.busy = false;
                    this.manualLedgerDialogVisible = false;
                    this.notice = 'سند مالی در دفتر کل ثبت شد.';
                    this.refreshData();
                },
                error: (e) => {
                    this.busy = false;
                    this.error = this.explain(e);
                },
            }),
        );
    }

    reverseEntry(entry: any): void {
        const reason = window.prompt('دلیل برگشت سند مالی را وارد کنید:');
        if (!reason?.trim()) return;
        this.busy = true;
        this.subs.add(
            this.client.reverseEntry(entry.id, reason.trim()).subscribe({
                next: () => {
                    this.busy = false;
                    this.notice = 'سند برگشتی با موفقیت صادر شد.';
                    this.refreshData();
                },
                error: (e) => {
                    this.busy = false;
                    this.error = this.explain(e);
                },
            }),
        );
    }

    saveFiscalYear(): void {
        this.busy = true;
        this.error = '';
        this.subs.add(
            this.client.createFiscalYear(this.fiscalForm).subscribe({
                next: () => {
                    this.busy = false;
                    this.fiscalDialogVisible = false;
                    this.notice = 'سال مالی جدید ایجاد شد.';
                    this.loadAll();
                },
                error: (e) => {
                    this.busy = false;
                    this.error = this.explain(e);
                },
            }),
        );
    }

    openCloseFiscalYear(fy: any): void {
        this.closeFiscalTarget = fy;
        this.closeFiscalForm = {
            lock: false,
            nextCode: '',
            nextTitle: '',
            nextStartDate: '',
            nextEndDate: '',
            carryForwardBudgets: true,
            carryForwardBalances: true,
        };
        this.closeFiscalDialogVisible = true;
    }

    confirmCloseFiscalYear(): void {
        if (!this.closeFiscalTarget) return;
        this.busy = true;
        this.subs.add(
            this.client.closeFiscalYear(this.closeFiscalTarget.id, this.closeFiscalForm).subscribe({
                next: () => {
                    this.busy = false;
                    this.closeFiscalDialogVisible = false;
                    this.notice = 'سال مالی با موفقیت بسته شد.';
                    this.loadAll();
                },
                error: (e) => {
                    this.busy = false;
                    this.error = this.explain(e);
                },
            }),
        );
    }

    setPeriodStatus(periodId: string, status: string): void {
        this.busy = true;
        this.subs.add(
            this.client.updatePeriodStatus(periodId, status).subscribe({
                next: () => {
                    this.busy = false;
                    this.loadAll();
                },
                error: (e) => {
                    this.busy = false;
                    this.error = this.explain(e);
                },
            }),
        );
    }

    exportReportCsv(): void {
        if (!this.reportRows.length) return;
        const keys = Object.keys(this.reportRows[0]);
        const csv = [
            keys.join(','),
            ...this.reportRows.map((r) => keys.map((k) => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(',')),
        ].join('\n');
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `accounting-report-${this.selectedReportType}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

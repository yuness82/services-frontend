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
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { TabViewModule } from 'primeng/tabview';
import { Subscription } from 'rxjs';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { JalaliDateInputComponent } from '../../foundation/ui/jalali-date-input.component';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { jalaliDateOnly } from '../../foundation/ui/persian-presentation';
import { FundingPerformanceDashboardComponent } from './funding-performance-dashboard.component';
import {
    AccountingBudgetClient,
    BUDGET_NAV_TABS,
    BudgetNavTab,
    formatReportCell,
    reportColumnKeys,
    reportColumnLabel,
} from './accounting-budget.client';

const FUNDING_TABS: Record<string, number> = {
    overview: 0,
    'annual-budget': 0,
    contracts: 1,
    deputies: 2,
    allocations: 3,
    tracking: 4,
    reports: 5,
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
        MultiSelectModule,
        TableModule,
        TabViewModule,
        PageFrameComponent,
        JalaliDateInputComponent,
        FundingPerformanceDashboardComponent,
    ],
    templateUrl: './funding-sources.component.html',
    styleUrls: ['../../foundation/ui/admin-workspace.scss', './accounting-budget.component.scss'],
})
export class FundingSourcesComponent implements OnInit, OnDestroy {
    activeTab = 0;
    loading = false;
    busy = false;
    error = '';
    notice = '';

    banks: any[] = [];
    fiscalYears: any[] = [];
    loanTypes: any[] = [];
    headings: any[] = [];
    deputies: any[] = [];

    selectedFiscalYearId = '';
    selectedReportType = 'by-bank';

    dashboard: any = null;
    sources: any[] = [];
    sourcesPaged: any[] = [];
    sourcesTotal = 0;
    sourcesPage = 1;
    sourcesLimit = 10;
    sourcesSearch = '';

    contractsPaged: any[] = [];
    contractsTotal = 0;
    contractsPage = 1;
    contractsLimit = 10;
    contractsSearch = '';

    deputiesPaged: any[] = [];
    deputiesTotal = 0;
    deputiesPage = 1;
    deputiesLimit = 10;
    deputiesSearch = '';

    allocations: any[] = [];
    allocationsTotal = 0;
    allocationsPage = 1;
    allocationsLimit = 10;
    allocationsSearch = '';

    disbursementLinks: any[] = [];
    linksTotal = 0;
    linksPage = 1;
    linksLimit = 10;
    linksSearch = '';

    reportRows: any[] = [];
    reportColumns: string[] = [];
    reportTotal = 0;
    reportPage = 1;
    reportLimit = 10;
    reportSearch = '';

    private readonly searchTimers = new Map<string, any>();

    bankChartData: any = null;
    deputyChartData: any = null;

    sourceDialogVisible = false;
    sourceForm = {
        code: '',
        title: '',
        sourceCategory: 'ADDITIONAL_BANK_FACILITY',
        bankId: null as number | null,
        deputyOrganId: null as number | null,
        deputyOrganTitle: '',
        responsibleOrganTitle: '',
        responsibleManager: '',
        fiscalYearId: '',
        eligibleLoanTypeIds: [] as number[],
        contractNumber: '',
        startDate: new Date().toISOString().slice(0, 10),
        expirationDate: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
        agreedAmount: 0,
        receivedAmount: 0,
        interestRate: 23,
        requireReceiptBeforeAllocation: true,
        repaymentConditions: '',
        contractualRestrictions: '',
        autoApprove: true,
    };

    allocDialogVisible = false;
    allocForm = {
        fundingSourceId: '',
        loanTypeId: null as number | null,
        accountHeadingId: null as number | null,
        organTitle: '',
        allocatedAmount: 0,
        notes: '',
    };

    revisionDialogVisible = false;
    revisionForm = {
        fundingSourceId: '',
        modificationType: 'INCREASE' as 'INCREASE' | 'DECREASE',
        amount: 0,
        reason: '',
        autoApprove: true,
    };

    receiptDialogVisible = false;
    receiptTarget: any = null;
    receiptAmount = 0;

    readonly categoryOptions = [
        { label: 'بودجه مصوب سالانه سازمان', value: 'ANNUAL_ORG_BUDGET' },
        { label: 'تسهیلات اعتباری بانکی (معاونت‌ها)', value: 'ADDITIONAL_BANK_FACILITY' },
        { label: 'سایر منابع مجاز', value: 'OTHER_AUTHORIZED' },
    ];

    readonly reportOptions = [
        { label: '۱. بودجه مصوب سالانه سازمان', value: 'annual-budget' },
        { label: '۲. تسهیلات اعتباری بانکی اضافی', value: 'bank-facilities' },
        { label: '۳. توزیع منابع بر اساس بانک', value: 'by-bank' },
        { label: '۴. عملکرد منابع بر اساس معاونت', value: 'by-deputy' },
        { label: '۵. هشدار انقضا و تعهدات منابع', value: 'expiration' },
        { label: '۶. تطبیق پرداخت وام به منبع مالی', value: 'reconciliation' },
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

    switchNavTab(tab: BudgetNavTab): void {
        if (tab.group === 'funding') {
            this.activeTab = tab.tabIndex;
        } else {
            void this.router.navigate([tab.route]);
        }
    }

    ngOnInit(): void {
        this.subs.add(
            this.route.paramMap.subscribe((pm) => {
                const tab = pm.get('tab') ?? '';
                if (tab in FUNDING_TABS) this.activeTab = FUNDING_TABS[tab];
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

    trackByKey(_: number, key: string): string {
        return key;
    }

    formatNumber(n: unknown): string {
        return this.numFmt.format(Number(n ?? 0));
    }

    formatDate(iso: string | null | undefined): string {
        return iso ? jalaliDateOnly(iso) : '-';
    }

    categoryLabel(cat: string): string {
        return this.categoryOptions.find((c) => c.value === cat)?.label ?? cat;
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
            this.client.fundingOptions().subscribe({
                next: (opt) => {
                    this.banks = opt.banks ?? [];
                    this.fiscalYears = opt.fiscalYears ?? [];
                    this.loanTypes = opt.loanTypes ?? [];
                    this.headings = opt.headings ?? [];
                    this.deputies = opt.deputies ?? [];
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
        const params: Record<string, string> = {};
        if (this.selectedFiscalYearId) params['fiscalYearId'] = this.selectedFiscalYearId;
        this.loading = true;
        this.subs.add(
            this.client.getFundingDashboard(params).subscribe({
                next: (res) => {
                    this.dashboard = res;
                    this.sources = res?.sources ?? [];
                    this.buildCharts();
                    this.loading = false;
                },
                error: (e) => {
                    this.error = this.explain(e);
                    this.loading = false;
                },
            }),
        );
        this.loadSourcesPaged();
        this.loadContractsPaged();
        this.loadDeputiesPaged();
        this.loadAllocationsPaged();
        this.loadLinksPaged();
        this.loadReport();
    }

    private debounceSearch(key: string, fn: () => void): void {
        const prev = this.searchTimers.get(key);
        if (prev) clearTimeout(prev);
        this.searchTimers.set(key, setTimeout(fn, 300));
    }

    onSourcesLazy(event: any): void {
        const rows = Number(event?.rows || 10);
        this.sourcesLimit = rows;
        this.sourcesPage = Math.floor(Number(event?.first || 0) / rows) + 1;
        this.loadSourcesPaged();
    }
    onSourcesSearchChange(): void {
        this.sourcesPage = 1;
        this.debounceSearch('sources', () => this.loadSourcesPaged());
    }
    loadSourcesPaged(): void {
        const params: Record<string, string> = { page: String(this.sourcesPage), limit: String(this.sourcesLimit) };
        if (this.selectedFiscalYearId) params['fiscalYearId'] = this.selectedFiscalYearId;
        if (this.sourcesSearch.trim()) params['search'] = this.sourcesSearch.trim();
        this.subs.add(this.client.listFundingSourcesPaged(params).subscribe((res) => {
            this.sourcesPaged = res.items ?? [];
            this.sourcesTotal = res.total ?? 0;
        }));
    }

    onContractsLazy(event: any): void {
        const rows = Number(event?.rows || 10);
        this.contractsLimit = rows;
        this.contractsPage = Math.floor(Number(event?.first || 0) / rows) + 1;
        this.loadContractsPaged();
    }
    onContractsSearchChange(): void {
        this.contractsPage = 1;
        this.debounceSearch('contracts', () => this.loadContractsPaged());
    }
    loadContractsPaged(): void {
        const params: Record<string, string> = { page: String(this.contractsPage), limit: String(this.contractsLimit) };
        if (this.selectedFiscalYearId) params['fiscalYearId'] = this.selectedFiscalYearId;
        if (this.contractsSearch.trim()) params['search'] = this.contractsSearch.trim();
        this.subs.add(this.client.listFundingSourcesPaged(params).subscribe((res) => {
            this.contractsPaged = res.items ?? [];
            this.contractsTotal = res.total ?? 0;
        }));
    }

    onDeputiesLazy(event: any): void {
        const rows = Number(event?.rows || 10);
        this.deputiesLimit = rows;
        this.deputiesPage = Math.floor(Number(event?.first || 0) / rows) + 1;
        this.loadDeputiesPaged();
    }
    onDeputiesSearchChange(): void {
        this.deputiesPage = 1;
        this.debounceSearch('deputies', () => this.loadDeputiesPaged());
    }
    loadDeputiesPaged(): void {
        const params: Record<string, string> = { page: String(this.deputiesPage), limit: String(this.deputiesLimit) };
        if (this.selectedFiscalYearId) params['fiscalYearId'] = this.selectedFiscalYearId;
        if (this.deputiesSearch.trim()) params['search'] = this.deputiesSearch.trim();
        this.subs.add(this.client.listDeputiesPaged(params).subscribe((res) => {
            this.deputiesPaged = res.items ?? [];
            this.deputiesTotal = res.total ?? 0;
        }));
    }

    onAllocationsLazy(event: any): void {
        const rows = Number(event?.rows || 10);
        this.allocationsLimit = rows;
        this.allocationsPage = Math.floor(Number(event?.first || 0) / rows) + 1;
        this.loadAllocationsPaged();
    }
    onAllocationsSearchChange(): void {
        this.allocationsPage = 1;
        this.debounceSearch('allocations', () => this.loadAllocationsPaged());
    }
    loadAllocationsPaged(): void {
        const params: Record<string, string> = { page: String(this.allocationsPage), limit: String(this.allocationsLimit) };
        if (this.selectedFiscalYearId) params['fiscalYearId'] = this.selectedFiscalYearId;
        if (this.allocationsSearch.trim()) params['search'] = this.allocationsSearch.trim();
        this.subs.add(this.client.listAllocationsPaged(params).subscribe((res) => {
            this.allocations = res.items ?? [];
            this.allocationsTotal = res.total ?? 0;
        }));
    }

    onLinksLazy(event: any): void {
        const rows = Number(event?.rows || 10);
        this.linksLimit = rows;
        this.linksPage = Math.floor(Number(event?.first || 0) / rows) + 1;
        this.loadLinksPaged();
    }
    onLinksSearchChange(): void {
        this.linksPage = 1;
        this.debounceSearch('links', () => this.loadLinksPaged());
    }
    loadLinksPaged(): void {
        const params: Record<string, string> = { page: String(this.linksPage), limit: String(this.linksLimit) };
        if (this.selectedFiscalYearId) params['fiscalYearId'] = this.selectedFiscalYearId;
        if (this.linksSearch.trim()) params['search'] = this.linksSearch.trim();
        this.subs.add(this.client.listDisbursementFundingPaged(params).subscribe((res) => {
            this.disbursementLinks = res.items ?? [];
            this.linksTotal = res.total ?? 0;
        }));
    }

    onReportLazy(event: any): void {
        const rows = Number(event?.rows || 10);
        this.reportLimit = rows;
        this.reportPage = Math.floor(Number(event?.first || 0) / rows) + 1;
        this.loadReport();
    }
    onReportSearchChange(): void {
        this.reportPage = 1;
        this.debounceSearch('report', () => this.loadReport());
    }
    loadReport(): void {
        const params: Record<string, string> = { page: String(this.reportPage), limit: String(this.reportLimit) };
        if (this.selectedFiscalYearId) params['fiscalYearId'] = this.selectedFiscalYearId;
        if (this.reportSearch.trim()) params['search'] = this.reportSearch.trim();
        this.subs.add(
            this.client.getFundingReport(this.selectedReportType, params).subscribe((res) => {
                this.reportRows = res?.rows ?? [];
                this.reportColumns = reportColumnKeys(this.reportRows);
                this.reportTotal = res?.total ?? this.reportRows.length;
            }),
        );
    }

    private buildCharts(): void {
        const byBank = this.dashboard?.byBank ?? [];
        this.bankChartData = {
            labels: byBank.map((b: any) => b.bankName),
            datasets: [
                { label: 'مبلغ قرارداد', data: byBank.map((b: any) => b.agreedAmount), backgroundColor: '#153e42' },
                { label: 'دریافتی واقعی', data: byBank.map((b: any) => b.receivedAmount), backgroundColor: '#0d9488' },
                { label: 'مصرف‌شده', data: byBank.map((b: any) => b.utilizedAmount), backgroundColor: '#3b82f6' },
            ],
        };
        const byDep = this.dashboard?.byDeputy ?? [];
        this.deputyChartData = {
            labels: byDep.map((d: any) => d.deputyOrganTitle),
            datasets: [
                {
                    data: byDep.map((d: any) => d.agreedAmount),
                    backgroundColor: ['#153e42', '#0d9488', '#3b82f6', '#f59e0b', '#6366f1'],
                },
            ],
        };
    }

    onDeputySelected(): void {
        const dep = this.deputies.find((d) => d.id === this.sourceForm.deputyOrganId);
        this.sourceForm.deputyOrganTitle = dep?.title ?? '';
    }

    openCreateSource(): void {
        this.sourceForm.fiscalYearId = this.selectedFiscalYearId || this.fiscalYears[0]?.id || '';
        this.sourceDialogVisible = true;
    }

    saveSource(): void {
        this.busy = true;
        this.error = '';
        this.subs.add(
            this.client.createFundingSource(this.sourceForm).subscribe({
                next: () => {
                    this.busy = false;
                    this.sourceDialogVisible = false;
                    this.notice = 'منبع تأمین مالی با موفقیت ثبت شد.';
                    this.refreshData();
                },
                error: (e) => {
                    this.busy = false;
                    this.error = this.explain(e);
                },
            }),
        );
    }

    updateReceipt(src: any): void {
        this.receiptTarget = src;
        this.receiptAmount = Number(src?.receivedAmount ?? 0);
        this.receiptDialogVisible = true;
    }

    saveReceipt(): void {
        if (!this.receiptTarget) return;
        const val = Number(this.receiptAmount ?? 0);
        if (!Number.isFinite(val) || val < 0) {
            this.error = 'مبلغ دریافت‌شده نمی‌تواند منفی باشد.';
            return;
        }
        this.busy = true;
        this.error = '';
        this.subs.add(
            this.client.updateReceivedAmount(this.receiptTarget.id, val).subscribe({
                next: () => {
                    this.busy = false;
                    this.receiptDialogVisible = false;
                    this.notice = 'مبلغ دریافت‌شده واقعی به‌روزرسانی شد.';
                    this.refreshData();
                },
                error: (e) => {
                    this.busy = false;
                    this.error = this.explain(e);
                },
            }),
        );
    }

    approveSource(src: any): void {
        this.busy = true;
        this.subs.add(
            this.client.approveFundingSource(src.id, true).subscribe({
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

    openCreateAllocation(): void {
        this.allocForm = {
            fundingSourceId: this.sources.find((s) => s.approvalStatus === 'approved')?.id || '',
            loanTypeId: null,
            accountHeadingId: null,
            organTitle: '',
            allocatedAmount: 0,
            notes: '',
        };
        this.allocDialogVisible = true;
    }

    saveAllocation(): void {
        this.busy = true;
        this.error = '';
        this.subs.add(
            this.client.createAllocation(this.allocForm).subscribe({
                next: () => {
                    this.busy = false;
                    this.allocDialogVisible = false;
                    this.notice = 'تخصیص منبع مالی با موفقیت ثبت شد.';
                    this.refreshData();
                },
                error: (e) => {
                    this.busy = false;
                    this.error = this.explain(e);
                },
            }),
        );
    }

    openRevisionDialog(src: any): void {
        this.revisionForm = {
            fundingSourceId: src.id,
            modificationType: 'INCREASE',
            amount: 0,
            reason: '',
            autoApprove: true,
        };
        this.revisionDialogVisible = true;
    }

    saveRevision(): void {
        if (!this.revisionForm.fundingSourceId) return;
        this.busy = true;
        this.error = '';
        this.subs.add(
            this.client
                .createFundingRevision(this.revisionForm.fundingSourceId, {
                    modificationType: this.revisionForm.modificationType,
                    amount: this.revisionForm.amount,
                    reason: this.revisionForm.reason,
                    autoApprove: this.revisionForm.autoApprove,
                })
                .subscribe({
                    next: () => {
                        this.busy = false;
                        this.revisionDialogVisible = false;
                        this.notice = 'اصلاحیه اعتبار منبع تأمین مالی با موفقیت اعمال شد.';
                        this.refreshData();
                    },
                    error: (e) => {
                        this.busy = false;
                        this.error = this.explain(e);
                    },
                }),
        );
    }
}

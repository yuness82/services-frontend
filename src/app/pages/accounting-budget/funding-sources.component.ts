import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, Optional } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TreeNode } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { TabViewModule } from 'primeng/tabview';
import { TreeModule } from 'primeng/tree';
import { Subscription, firstValueFrom } from 'rxjs';
import { UserService } from '@/@services/user.service';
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
    'unit-dashboard': 6,
    hierarchy: 7,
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
        TreeModule,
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
        organId: null as number | null,
        organTitle: '',
        allocatedAmount: 0,
        allocationDate: new Date().toISOString().slice(0, 10),
        notes: '',
        idempotencyKey: '',
    };

    unitDashboard: any = null;
    selectedUnitOrganId: number | null = null;
    hierarchyData: any = null;
    hierarchyTreeNodes: TreeNode[] = [];

    distributeDialogVisible = false;
    distributeParent: any = null;
    distributeOrganNodes: TreeNode[] = [];
    selectedDistributeOrganNode: TreeNode | null = null;
    distributeTreeLoading = false;
    distributeForm = {
        organId: null as number | null,
        organTitle: '',
        loanTypeId: null as number | null,
        allocatedAmount: 0,
        allocationDate: new Date().toISOString().slice(0, 10),
        notes: '',
        idempotencyKey: '',
    };

    editAllocDialogVisible = false;
    editAllocTarget: any = null;
    editAllocForm = { allocatedAmount: 0, reason: '' };

    auditDialogVisible = false;
    auditTarget: any = null;
    auditItems: any[] = [];

    organTreeNodes: TreeNode[] = [];
    private allOrganTreeNodes: TreeNode[] = [];
    selectedOrganNode: TreeNode | null = null;
    organTreeLoading = false;
    organTreeError = '';
    organSearch = '';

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

    categoryOptions: Array<{ label: string; value: string }> = [];
    modificationTypeOptions: Array<{ label: string; value: string }> = [];
    currencyUnit = '';
    unitDashboardKpiCards: Array<{ key: string; label: string; value: string; highlight?: boolean }> = [];

    private rebuildUnitDashboardKpiCards(): void {
        const us = this.unitDashboard?.summary;
        if (!us) {
            this.unitDashboardKpiCards = [];
            return;
        }
        this.unitDashboardKpiCards = [
            { key: 'allocated', label: 'بودجه تخصیص‌یافته به واحد', value: this.formatNumber(us.allocatedToUnit) },
            { key: 'distributed', label: 'بودجه توزیع‌شده به زیرمجموعه‌ها', value: this.formatNumber(us.distributedToSubordinates) },
            { key: 'commitments', label: 'تعهدات معتبر', value: this.formatNumber(us.validCommitments) },
            { key: 'disbursed', label: 'میزان مصرف‌شده', value: this.formatNumber(us.disbursedAmount) },
            { key: 'remaining', label: 'مانده قابل تخصیص', value: this.formatNumber(us.remainingToAllocate), highlight: true },
        ];
    }

    trackByKpiCard(_index: number, item: { key: string }): string {
        return item.key;
    }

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
        @Optional() private readonly oauthUserService?: UserService,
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
                    this.categoryOptions = opt.categories ?? [];
                    this.modificationTypeOptions = opt.modificationTypes ?? [];
                    this.currencyUnit = opt.currencyUnit ?? '';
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
        this.loadUnitDashboard(this.selectedUnitOrganId);
        this.loadAllocationHierarchy();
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

    get selectedSourceRemaining(): number {
        const src = this.sources.find((s) => s.id === this.allocForm.fundingSourceId);
        if (!src) return 0;
        const cap = src.requireReceiptBeforeAllocation ? Number(src.receivedAmount || 0) : Number(src.agreedAmount || 0);
        return Math.max(0, cap - Number(src.allocatedAmount || 0));
    }

    get allocAmountExceedsRemaining(): boolean {
        return Number(this.allocForm.allocatedAmount || 0) > this.selectedSourceRemaining;
    }

    get distributeAmountExceedsRemaining(): boolean {
        const rem = Number(this.distributeParent?.remainingAmount ?? 0);
        return Number(this.distributeForm.allocatedAmount || 0) > rem;
    }

    get editAllocMinAllowed(): number {
        if (!this.editAllocTarget) return 1;
        return (
            Number(this.editAllocTarget.distributedAmount || 0) +
            Number(this.editAllocTarget.committedAmount || 0) +
            Number(this.editAllocTarget.disbursedAmount || 0)
        );
    }

    private newIdempotencyKey(): string {
        return typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }

    loadUnitDashboard(organId?: number | null): void {
        const params: Record<string, string> = {};
        if (this.selectedFiscalYearId) params['fiscalYearId'] = this.selectedFiscalYearId;
        if (organId) params['organId'] = String(organId);
        this.subs.add(
            this.client.getUnitBudgetDashboard(params).subscribe({
                next: (res) => {
                    this.unitDashboard = res;
                    this.selectedUnitOrganId = res?.organId ?? organId ?? null;
                    this.rebuildUnitDashboardKpiCards();
                },
                error: () => {},
            }),
        );
    }

    loadAllocationHierarchy(): void {
        const params: Record<string, string> = {};
        if (this.selectedFiscalYearId) params['fiscalYearId'] = this.selectedFiscalYearId;
        this.subs.add(
            this.client.getAllocationHierarchy(params).subscribe({
                next: (res) => {
                    this.hierarchyData = res;
                    this.hierarchyTreeNodes = this.toHierarchyTreeNodes(res?.roots ?? []);
                },
                error: () => {},
            }),
        );
    }

    private toHierarchyTreeNodes(nodes: any[]): TreeNode[] {
        return (nodes || []).map((n) => ({
            key: n.id,
            label: `${n.organTitle || 'واحد ' + (n.organId ?? '-')} — تخصیص: ${this.formatNumber(n.allocatedAmount)} | توزیع‌شده: ${this.formatNumber(n.distributedAmount)} | مانده: ${this.formatNumber(n.remainingAmount)} ریال`,
            data: n,
            expanded: (n.children?.length ?? 0) > 0,
            children: this.toHierarchyTreeNodes(n.children ?? []),
        }));
    }

    onHierarchyNodeSelect(event: { node: TreeNode }): void {
        const nodeData = event?.node?.data;
        if (!nodeData) return;
        const organId = Number(nodeData.organId);
        if (Number.isInteger(organId) && organId > 0) {
            this.loadUnitDashboard(organId);
            return;
        }
        // Fallback for legacy allocations without organId so stale data is never shown
        this.selectedUnitOrganId = null;
        this.unitDashboard = {
            organId: null,
            organTitle: nodeData.organTitle || '-',
            summary: {
                allocatedToUnit: Number(nodeData.allocatedAmount || 0),
                distributedToSubordinates: Number(nodeData.distributedAmount || 0),
                validCommitments: Number(nodeData.committedAmount || 0),
                disbursedAmount: Number(nodeData.disbursedAmount || 0),
                remainingToAllocate: Number(nodeData.remainingAmount || 0),
            },
            received: [nodeData],
            distributed: nodeData.children ?? [],
        };
        this.rebuildUnitDashboardKpiCards();
    }

    openCreateAllocation(): void {
        this.allocForm = {
            fundingSourceId: this.sources.find((s) => s.approvalStatus === 'approved')?.id || '',
            loanTypeId: null,
            accountHeadingId: null,
            organId: null,
            organTitle: '',
            allocatedAmount: 0,
            allocationDate: new Date().toISOString().slice(0, 10),
            notes: '',
            idempotencyKey: this.newIdempotencyKey(),
        };
        this.selectedOrganNode = null;
        this.organSearch = '';
        this.allocDialogVisible = true;
        if (!this.allOrganTreeNodes.length) {
            this.loadOrganTree();
        } else {
            this.organTreeNodes = this.allOrganTreeNodes;
        }
    }

    openDistributeDialog(parent: any): void {
        this.distributeParent = parent;
        this.selectedDistributeOrganNode = null;
        this.distributeForm = {
            organId: null,
            organTitle: '',
            loanTypeId: parent.loanTypeId ?? null,
            allocatedAmount: 0,
            allocationDate: new Date().toISOString().slice(0, 10),
            notes: '',
            idempotencyKey: this.newIdempotencyKey(),
        };
        this.distributeDialogVisible = true;
        this.loadDirectSubordinates(parent.organId);
    }

    private findHierarchyNodeById(nodes: any[], id: string): any | null {
        for (const n of nodes || []) {
            if (n.id === id) return n;
            const found = this.findHierarchyNodeById(n.children ?? [], id);
            if (found) return found;
        }
        return null;
    }

    private toSubtreeOrganNodes(nodes: any[]): TreeNode[] {
        return (nodes || [])
            .filter((n) => n?.organId)
            .map((n) => {
                const children = this.toSubtreeOrganNodes(n.children ?? []);
                return {
                    key: String(n.organId),
                    label: n.organTitle || `واحد ${n.organId}`,
                    data: { id: n.organId, title: n.organTitle },
                    expanded: children.length > 0,
                    leaf: children.length === 0,
                    children,
                };
            });
    }

    private async fetchOAuthChildren(parentOrganId: number): Promise<any[]> {
        if (!this.oauthUserService) return [];
        for (const permissionFilter of [1, 0]) {
            try {
                const res: any = await firstValueFrom(
                    this.oauthUserService.getVirtualByOrganIdAndPermissions({
                        id: parentOrganId,
                        permissionFilter,
                    }),
                );
                const list = Array.isArray(res) ? res : (res?.data ?? []);
                const filtered = list.filter((x: any) => Number(x?.id) !== Number(parentOrganId));
                if (filtered.length) return filtered;
            } catch {
                // try next filter
            }
        }
        try {
            const res: any = await firstValueFrom(
                this.oauthUserService.getUserVirtualByOrganId(String(parentOrganId)),
            );
            const list = Array.isArray(res) ? res : (res?.data ?? []);
            const filtered = list.filter((x: any) => Number(x?.id) !== Number(parentOrganId));
            if (filtered.length) return filtered;
        } catch {
            // ignore fallback error
        }
        return [];
    }

    private findOrganTreeNodeByKey(nodes: TreeNode[], key: string): TreeNode | null {
        for (const n of nodes || []) {
            if (String(n.key ?? n.data?.id ?? '') === key) return n;
            const found = this.findOrganTreeNodeByKey(n.children ?? [], key);
            if (found) return found;
        }
        return null;
    }

    private loadDirectSubordinates(parentOrganId?: number | null): void {
        this.distributeOrganNodes = [];
        this.distributeTreeLoading = true;
        const loadKnownSubtree = () => {
            const parentNode = this.distributeParent?.id
                ? this.findHierarchyNodeById(this.hierarchyData?.roots ?? [], this.distributeParent.id)
                : null;
            this.distributeOrganNodes = parentNode
                ? this.toSubtreeOrganNodes(parentNode.children ?? [])
                : [];
            this.distributeTreeLoading = false;
        };

        if (!parentOrganId) {
            // Legacy allocation without organId: load OAuth tree so user can pick target unit
            if (this.allOrganTreeNodes.length) {
                this.distributeOrganNodes = [...this.allOrganTreeNodes];
                this.distributeTreeLoading = false;
            } else if (this.oauthUserService) {
                this.subs.add(
                    this.oauthUserService.getVirtualOrgan().subscribe({
                        next: (res: any) => {
                            const list = Array.isArray(res) ? res : (res?.data ?? []);
                            this.allOrganTreeNodes = this.toOrganTreeNodes(list);
                            this.distributeOrganNodes = [...this.allOrganTreeNodes];
                            this.distributeTreeLoading = false;
                        },
                        error: () => loadKnownSubtree(),
                    }),
                );
            } else {
                loadKnownSubtree();
            }
            return;
        }

        const cachedNode = this.findOrganTreeNodeByKey(this.allOrganTreeNodes, String(parentOrganId));
        if (cachedNode?.children?.length) {
            this.distributeOrganNodes = [...cachedNode.children];
            this.distributeTreeLoading = false;
            return;
        }

        if (!this.oauthUserService) {
            loadKnownSubtree();
            return;
        }
        void this.fetchOAuthChildren(Number(parentOrganId)).then((list) => {
            const nodes = this.toOrganTreeNodes(list);
            if (nodes.length) {
                this.distributeOrganNodes = [...nodes];
                this.distributeTreeLoading = false;
            } else {
                loadKnownSubtree();
            }
        });
    }

    onDistributeOrganSelect(event: { node: TreeNode }): void {
        const node = event?.node;
        if (!node) return;
        this.selectedDistributeOrganNode = node;
        const idNum = Number(node.data?.id ?? node.key);
        this.distributeForm.organId = Number.isFinite(idNum) && idNum > 0 ? idNum : null;
        this.distributeForm.organTitle = node.label ?? '';
    }

    saveDistribute(): void {
        if (!this.distributeParent || this.distributeAmountExceedsRemaining || !this.distributeForm.organId) return;
        this.busy = true;
        this.error = '';
        this.subs.add(
            this.client
                .distributeAllocation(this.distributeParent.id, {
                    ...this.distributeForm,
                    fiscalYearId: this.distributeParent.fiscalYearId,
                    verifiedSubordinate: true,
                })
                .subscribe({
                    next: () => {
                        this.busy = false;
                        this.distributeDialogVisible = false;
                        this.notice = 'توزیع بودجه به واحد زیرمجموعه با موفقیت ثبت شد.';
                        this.refreshData();
                    },
                    error: (e) => {
                        this.busy = false;
                        this.error = this.explain(e);
                    },
                }),
        );
    }

    openEditAllocation(a: any): void {
        this.editAllocTarget = a;
        this.editAllocForm = {
            allocatedAmount: Number(a.allocatedAmount || 0),
            reason: '',
        };
        this.editAllocDialogVisible = true;
    }

    saveEditAllocation(): void {
        if (!this.editAllocTarget) return;
        this.busy = true;
        this.error = '';
        this.subs.add(
            this.client.updateAllocationAmount(this.editAllocTarget.id, this.editAllocForm).subscribe({
                next: () => {
                    this.busy = false;
                    this.editAllocDialogVisible = false;
                    this.notice = 'مبلغ تخصیص با موفقیت تعدیل شد.';
                    this.refreshData();
                },
                error: (e) => {
                    this.busy = false;
                    this.error = this.explain(e);
                },
            }),
        );
    }

    cancelAllocationRow(a: any): void {
        this.busy = true;
        this.error = '';
        this.subs.add(
            this.client.cancelAllocation(a.id, 'لغو تخصیص از پنل مدیریت').subscribe({
                next: () => {
                    this.busy = false;
                    this.notice = 'تخصیص با موفقیت لغو شد.';
                    this.refreshData();
                },
                error: (e) => {
                    this.busy = false;
                    this.error = this.explain(e);
                },
            }),
        );
    }

    openAllocationAudit(a: any): void {
        this.auditTarget = a;
        this.auditItems = [];
        this.auditDialogVisible = true;
        this.subs.add(
            this.client.getAllocationAudit(a.id).subscribe({
                next: (rows) => (this.auditItems = rows ?? []),
                error: (e) => (this.error = this.explain(e)),
            }),
        );
    }

    private toOrganTreeNodes(items: any[]): TreeNode[] {
        const list = Array.isArray(items) ? items : [];
        const byId = new Map<string, TreeNode>();
        const roots: TreeNode[] = [];
        for (const item of list) {
            const id = String(item?.id ?? '');
            if (!id) continue;
            const label = item?.Title || item?.title || item?.name || id;
            const hasChildren =
                item?.IsParent === true ||
                item?.IsParent === 1 ||
                Number(item?.IsParent) === 1 ||
                item?.isParent === true ||
                item?.isParent === 1 ||
                Number(item?.isParent) === 1 ||
                item?.hasChildren === true;
            byId.set(id, {
                key: id,
                label,
                data: item,
                leaf: !hasChildren,
                children: [],
            });
        }
        for (const item of list) {
            const id = String(item?.id ?? '');
            const parentId =
                item?.ParentId != null
                    ? String(item.ParentId)
                    : item?.parentId != null
                      ? String(item.parentId)
                      : '';
            const node = byId.get(id);
            if (!node) continue;
            const parent = parentId ? byId.get(parentId) : undefined;
            if (parent && parent !== node) {
                parent.children = parent.children ?? [];
                parent.children.push(node);
                parent.leaf = false;
            } else {
                roots.push(node);
            }
        }
        return roots;
    }

    private filterOrganNodes(nodes: TreeNode[], query: string): TreeNode[] {
        const q = query.trim().toLocaleLowerCase('fa');
        if (!q) return nodes;
        const result: TreeNode[] = [];
        for (const n of nodes) {
            const matchedChildren = n.children?.length ? this.filterOrganNodes(n.children, q) : [];
            const selfMatches = (n.label ?? '').toLocaleLowerCase('fa').includes(q);
            if (selfMatches || matchedChildren.length) {
                result.push({
                    ...n,
                    expanded: matchedChildren.length > 0,
                    children: matchedChildren.length ? matchedChildren : n.children,
                });
            }
        }
        return result;
    }

    loadOrganTree(filter?: string): void {
        if (filter !== undefined && this.allOrganTreeNodes.length) {
            this.organTreeNodes = this.filterOrganNodes(this.allOrganTreeNodes, filter);
            return;
        }
        if (!this.oauthUserService) {
            this.organTreeError = 'سرویس درخت سازمانی در دسترس نیست.';
            return;
        }
        this.organTreeLoading = true;
        this.organTreeError = '';
        this.subs.add(
            this.oauthUserService.getVirtualOrgan().subscribe({
                next: (res: any) => {
                    const list = Array.isArray(res) ? res : (res?.data ?? []);
                    this.allOrganTreeNodes = this.toOrganTreeNodes(list);
                    this.organTreeNodes = filter?.trim()
                        ? this.filterOrganNodes(this.allOrganTreeNodes, filter)
                        : this.allOrganTreeNodes;
                    this.organTreeLoading = false;
                },
                error: () => {
                    this.organTreeError = 'دریافت درخت سازمانی از OAuth ممکن نشد.';
                    this.organTreeLoading = false;
                },
            }),
        );
    }

    onOrganNodeExpand(event: { node: TreeNode }): void {
        const node = event?.node;
        if (!node || node.leaf || (node.children && node.children.length > 0) || !this.oauthUserService) return;
        const unitId = Number(node.data?.id ?? node.key);
        if (!Number.isFinite(unitId) || unitId <= 0) return;
        this.organTreeLoading = true;
        this.distributeTreeLoading = true;
        void this.fetchOAuthChildren(unitId).then((list) => {
            const children = this.toOrganTreeNodes(list);
            node.children = children;
            node.leaf = children.length === 0;
            this.organTreeNodes = [...this.organTreeNodes];
            this.distributeOrganNodes = [...this.distributeOrganNodes];
            this.organTreeLoading = false;
            this.distributeTreeLoading = false;
        });
    }

    onOrganNodeSelect(event: { node: TreeNode }): void {
        const node = event?.node;
        if (!node) return;
        this.selectedOrganNode = node;
        const idNum = Number(node.data?.id ?? node.key);
        this.allocForm.organId = Number.isFinite(idNum) && idNum > 0 ? idNum : null;
        this.allocForm.organTitle = node.label ?? '';
    }

    onOrganNodeUnselect(): void {
        this.selectedOrganNode = null;
        this.allocForm.organId = null;
        this.allocForm.organTitle = '';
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

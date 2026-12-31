import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { CheckboxModule } from 'primeng/checkbox';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { TableModule } from 'primeng/table';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { JalaliDateInputComponent } from '../../foundation/ui/jalali-date-input.component';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { jalaliDateOnly } from '../../foundation/ui/persian-presentation';
import { OrganizationalAssetsClient } from './organizational-assets.client';

export type AssetTabKey =
    | 'dashboard'
    | 'categories'
    | 'inventory'
    | 'funding'
    | 'allocations'
    | 'programs'
    | 'audience'
    | 'applications'
    | 'review'
    | 'selection'
    | 'contracts'
    | 'handover'
    | 'history'
    | 'reports'
    | 'settings';

@Component({
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        ButtonModule,
        ChartModule,
        CheckboxModule,
        DropdownModule,
        InputNumberModule,
        InputTextModule,
        InputTextareaModule,
        TableModule,
        PageFrameComponent,
        JalaliDateInputComponent,
    ],
    templateUrl: './organizational-assets.component.html',
    styleUrls: ['./organizational-assets.component.scss'],
})
export class OrganizationalAssetsComponent implements OnInit {
    readonly navItems: Array<{ key: AssetTabKey; label: string; icon: string }> = [
        { key: 'dashboard', label: 'داشبورد مدیریتی', icon: 'pi pi-th-large' },
        { key: 'categories', label: 'انواع دارایی', icon: 'pi pi-tags' },
        { key: 'inventory', label: 'موجودی و شناسنامه', icon: 'pi pi-box' },
        { key: 'funding', label: 'منابع مالی', icon: 'pi pi-wallet' },
        { key: 'allocations', label: 'تخصیص بودجه و ظرفیت', icon: 'pi pi-sitemap' },
        { key: 'programs', label: 'طرح‌های واگذاری', icon: 'pi pi-briefcase' },
        { key: 'audience', label: 'جامعه هدف', icon: 'pi pi-users' },
        { key: 'applications', label: 'درخواست‌های پرسنلی', icon: 'pi pi-file-edit' },
        { key: 'review', label: 'بررسی و تأیید', icon: 'pi pi-check-square' },
        { key: 'selection', label: 'اولویت‌بندی و انتخاب', icon: 'pi pi-sort-amount-up' },
        { key: 'contracts', label: 'قراردادها و اسناد', icon: 'pi pi-file' },
        { key: 'handover', label: 'تحویل نهایی', icon: 'pi pi-send' },
        { key: 'history', label: 'سوابق پرسنل', icon: 'pi pi-history' },
        { key: 'reports', label: 'گزارش‌ها و تحلیل‌ها', icon: 'pi pi-chart-bar' },
        { key: 'settings', label: 'تنظیمات و ضوابط', icon: 'pi pi-cog' },
    ];

    activeTab: AssetTabKey = 'dashboard';
    loading = false;
    busy = false;
    error = '';
    notice = '';
    currencyUnit = 'ریال';

    options: any = {};
    dashboard: any = null;
    kpiCards: Array<{ key: string; label: string; value: string; icon: string; accent?: boolean; hint?: string }> = [];

    categories: any[] = [];
    assetTypes: any[] = [];
    assets: any[] = [];
    fundingSources: any[] = [];
    budgetTxs: any[] = [];
    allocations: any[] = [];
    programs: any[] = [];
    applications: any[] = [];
    contracts: any[] = [];
    auditLogs: any[] = [];

    assetStatusChart: any = null;
    programCategoryChart: any = null;
    budgetChart: any = null;
    appStatusChart: any = null;
    barOptions: any = null;
    doughnutOptions: any = null;

    // Forms
    catForm: any = { code: '', title: '', description: '', icon: 'pi pi-box' };
    typeForm: any = { categoryId: '', code: '', title: '', trackingMode: 'INDIVIDUAL' };
    assetForm: any = { assetTypeId: '', code: '', title: '', serialNumber: '', quantityTotal: 1, location: '', purchaseCost: 0, appraisedValue: 0, isNonCash: false, acquisitionDate: '', acquisitionSource: '' };
    fundingForm: any = { code: '', title: '', fiscalYear: '1405', approvedBudget: 0, receivedFunds: 0, notes: '' };
    txForm: any = { fundingSourceId: '', txType: 'RECEIVE', amount: 0, reference: '', notes: '' };
    allocForm: any = { fundingSourceId: '', programId: '', assetTypeId: '', fiscalYear: '1405', organId: null, organTitle: '', monetaryAllocated: 0, qtyAllocated: 0, notes: '' };
    progForm: any = { code: '', title: '', description: '', assetCategoryId: '', assetTypeId: '', fundingSourceId: '', fiscalYear: '1405', transferMethod: 'FREE_TRANSFER', selectionMethod: 'PRIORITY', unitPrice: 0, appraisedValue: 0, totalQty: 1, openAt: '', deadlineAt: '', selectionAt: '', deliveryDeadlineAt: '' };
    appForm: any = { programId: '', userId: '', requestedQty: 1, score: null };
    contractForm: any = { applicationId: '', docType: 'TRANSFER_AGREEMENT', title: '', docRef: '', signedAt: '', notes: '' };

    inventorySearch = '';
    historyUserSearch = '';

    private readonly numFmt = new Intl.NumberFormat('fa-IR');

    constructor(
        private readonly client: OrganizationalAssetsClient,
        private readonly route: ActivatedRoute,
        private readonly router: Router,
    ) {}

    ngOnInit(): void {
        this.route.paramMap.subscribe((pm) => {
            const tab = (pm.get('tab') ?? 'dashboard') as AssetTabKey;
            if (this.navItems.some((n) => n.key === tab)) {
                this.activeTab = tab;
                this.tabLoaders[tab]?.();
            }
        });
        this.loadOptions();
    }

    switchTab(tab: AssetTabKey): void {
        this.activeTab = tab;
        this.error = '';
        this.notice = '';
        this.tabLoaders[tab]?.();
        void this.router.navigate(['/assets', tab]);
    }

    trackByKey(_i: number, item: { key: string }): string {
        return item.key;
    }

    formatNumber(v: unknown): string {
        return this.numFmt.format(Number(v ?? 0));
    }

    formatDate(iso?: string | null): string {
        return iso ? jalaliDateOnly(iso) : '-';
    }

    private explain(err: any): string {
        return err?.error?.message || apiErrorMessages(err).join(' ') || 'خطا در ارتباط با سرور';
    }

    lookupLabel(listKey: string, value: string): string {
        const list: Array<{ label: string; value: string }> = this.options?.[listKey] ?? [];
        return list.find((x) => x.value === value)?.label ?? value;
    }

    loadOptions(): void {
        this.client.options().subscribe({
            next: (opt) => {
                this.options = opt ?? {};
                this.currencyUnit = opt?.currencyUnit || 'ریال';
                if (this.dashboard) this.buildCharts(this.dashboard);
            },
            error: () => {},
        });
    }

    private fetchList<T>(req$: { subscribe: (obs: any) => any }, assign: (rows: T[]) => void): void {
        req$.subscribe({ next: (rows: T[]) => assign(rows ?? []), error: () => {} });
    }

    private readonly tabLoaders: Record<AssetTabKey, () => void> = {
        dashboard: () => this.loadDashboard(),
        categories: () => {
            this.fetchList(this.client.listCategories(), (r) => (this.categories = r));
            this.fetchList(this.client.listAssetTypes(), (r) => (this.assetTypes = r));
        },
        inventory: () => {
            this.fetchList(this.client.listAssets(), (r) => (this.assets = r));
            if (!this.assetTypes.length) this.fetchList(this.client.listAssetTypes(), (r) => (this.assetTypes = r));
        },
        funding: () => {
            this.fetchList(this.client.listFundingSources(), (r) => (this.fundingSources = r));
            this.fetchList(this.client.listBudgetTxs(), (r) => (this.budgetTxs = r));
        },
        allocations: () => {
            this.fetchList(this.client.listAllocations(), (r) => (this.allocations = r));
            if (!this.fundingSources.length) this.fetchList(this.client.listFundingSources(), (r) => (this.fundingSources = r));
            if (!this.programs.length) this.fetchList(this.client.listPrograms(), (r) => (this.programs = r));
            if (!this.assetTypes.length) this.fetchList(this.client.listAssetTypes(), (r) => (this.assetTypes = r));
        },
        programs: () => {
            this.fetchList(this.client.listPrograms(), (r) => (this.programs = r));
            if (!this.categories.length) this.fetchList(this.client.listCategories(), (r) => (this.categories = r));
            if (!this.assetTypes.length) this.fetchList(this.client.listAssetTypes(), (r) => (this.assetTypes = r));
            if (!this.fundingSources.length) this.fetchList(this.client.listFundingSources(), (r) => (this.fundingSources = r));
        },
        audience: () => this.fetchList(this.client.listPrograms(), (r) => (this.programs = r)),
        applications: () => {
            this.fetchList(this.client.listApplications(), (r) => (this.applications = r));
            if (!this.programs.length) this.fetchList(this.client.listPrograms(), (r) => (this.programs = r));
        },
        review: () => this.fetchList(this.client.listApplications(), (r) => (this.applications = r)),
        selection: () => this.fetchList(this.client.listApplications(), (r) => (this.applications = r)),
        contracts: () => {
            this.fetchList(this.client.listContracts(), (r) => (this.contracts = r));
            if (!this.applications.length) this.fetchList(this.client.listApplications(), (r) => (this.applications = r));
        },
        handover: () => this.fetchList(this.client.listApplications(), (r) => (this.applications = r)),
        history: () => this.fetchList(this.client.listApplications(), (r) => (this.applications = r)),
        reports: () => this.fetchList(this.client.listAudit(), (r) => (this.auditLogs = r)),
        settings: () => {},
    };

    loadAll(): void {
        this.tabLoaders[this.activeTab]?.();
    }

    private loadDashboard(): void {
        this.loading = true;
        this.client.dashboard().subscribe({
            next: (d) => {
                this.dashboard = d;
                this.kpiCards = [
                    { key: 'programs', label: 'کل طرح‌های واگذاری', value: this.formatNumber(d.totalPrograms), icon: 'pi pi-briefcase', hint: `${this.formatNumber(d.activePrograms)} فعال` },
                    { key: 'assets', label: 'کل دارایی‌های ثبت‌شده', value: this.formatNumber(d.totalAssets), icon: 'pi pi-box', accent: true, hint: `${this.formatNumber(d.availableAssets)} موجود و قابل واگذاری` },
                    { key: 'value', label: `ارزش برآوردی اموال (${this.currencyUnit})`, value: this.formatNumber(d.totalAppraisedValue), icon: 'pi pi-chart-line', hint: `${this.formatNumber(d.reservedAssets)} رزروشده / ${this.formatNumber(d.deliveredAssets)} تحویل‌شده` },
                    { key: 'received', label: `اعتبار واقعی دریافت‌شده (${this.currencyUnit})`, value: this.formatNumber(d.receivedFunds), icon: 'pi pi-wallet', accent: true, hint: `مصوب: ${this.formatNumber(d.approvedBudget)}` },
                    { key: 'remaining', label: `مانده قابل تخصیص (${this.currencyUnit})`, value: this.formatNumber(d.remainingBudget), icon: 'pi pi-check-circle', hint: `هزینه قطعی: ${this.formatNumber(d.spentAmount)}` },
                    { key: 'apps', label: 'کل درخواست‌های پرسنلی', value: this.formatNumber(d.totalApplications), icon: 'pi pi-file-edit', hint: `${this.formatNumber(d.selectedApplications)} منتخب` },
                    { key: 'wait', label: 'در لیست انتظار / بررسی', value: this.formatNumber(d.waitlistedApplications), icon: 'pi pi-clock', hint: `${this.formatNumber(d.rejectedApplications)} ردشده` },
                    { key: 'delivered', label: 'مزایای تحویل‌شده', value: this.formatNumber(d.deliveredBenefits), icon: 'pi pi-send', accent: true, hint: `${this.formatNumber(d.blockedAssets)} مسدود / تعمیر` },
                ];
                this.buildCharts(d);
                this.loading = false;
            },
            error: (e) => { this.error = this.explain(e); this.loading = false; },
        });
    }

    private buildCharts(d: any): void {
        const family = 'Vazirmatn, IRANSans, Tahoma, sans-serif';
        const legend = { position: 'bottom', rtl: true, labels: { color: '#334155', font: { family, size: 12 }, boxWidth: 12, padding: 12 } };
        const tooltip = { rtl: true, backgroundColor: '#0f2930', titleFont: { family, size: 12 }, bodyFont: { family, size: 12 }, padding: 10, cornerRadius: 8 };
        this.barOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend, tooltip },
            scales: {
                x: { ticks: { color: '#475569', font: { family, size: 11 } }, grid: { display: false } },
                y: { ticks: { color: '#64748b', font: { family, size: 11 } }, grid: { color: '#f1f5f9' } },
            },
        };
        this.doughnutOptions = { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend, tooltip } };
        const palette = ['#0f766e', '#14b8a6', '#155e75', '#f59e0b', '#6366f1', '#ec4899', '#64748b', '#ef4444'];

        const ab = d.assetsByStatus ?? [];
        this.assetStatusChart = ab.length ? { labels: ab.map((x: any) => this.lookupLabel('assetStatuses', x.status)), datasets: [{ data: ab.map((x: any) => x.count), backgroundColor: palette.slice(0, ab.length), borderWidth: 2, borderColor: '#fff' }] } : null;

        const pc = d.programsByCategory ?? [];
        this.programCategoryChart = pc.length ? { labels: pc.map((x: any) => x.categoryTitle), datasets: [{ label: 'تعداد طرح', data: pc.map((x: any) => x.count), backgroundColor: palette.slice(0, pc.length), borderRadius: 6 }] } : null;

        const bs = d.budgetBySource ?? [];
        this.budgetChart = bs.length ? {
            labels: bs.map((x: any) => x.title),
            datasets: [
                { label: 'مصوب', data: bs.map((x: any) => x.approved), backgroundColor: '#155e75', borderRadius: 6 },
                { label: 'دریافتی واقعی', data: bs.map((x: any) => x.received), backgroundColor: '#0d9488', borderRadius: 6 },
                { label: 'تخصیص‌یافته', data: bs.map((x: any) => x.allocated), backgroundColor: '#f59e0b', borderRadius: 6 },
                { label: 'هزینه قطعی', data: bs.map((x: any) => x.spent), backgroundColor: '#6366f1', borderRadius: 6 },
            ],
        } : null;

        const ap = d.appsByStatus ?? [];
        this.appStatusChart = ap.length ? { labels: ap.map((x: any) => this.lookupLabel('applicationStatuses', x.status)), datasets: [{ data: ap.map((x: any) => x.count), backgroundColor: palette.slice(0, ap.length), borderWidth: 2, borderColor: '#fff' }] } : null;
    }

    get filteredAssets(): any[] {
        const q = this.inventorySearch.trim().toLowerCase();
        if (!q) return this.assets;
        return this.assets.filter((a) => `${a.code} ${a.title} ${a.serialNumber ?? ''} ${a.assetTypeTitle ?? ''}`.toLowerCase().includes(q));
    }

    get filteredHistoryApps(): any[] {
        const q = this.historyUserSearch.trim().toLowerCase();
        if (!q) return this.applications;
        return this.applications.filter((a) => `${a.userId} ${a.userName ?? ''} ${a.organTitle ?? ''} ${a.programTitle ?? ''}`.toLowerCase().includes(q));
    }

    saveCategory(): void {
        this.busy = true; this.error = '';
        this.client.createCategory(this.catForm).subscribe({
            next: () => { this.busy = false; this.notice = 'دسته‌بندی جدید ثبت شد.'; this.catForm = { code: '', title: '', description: '', icon: 'pi pi-box' }; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    saveAssetType(): void {
        this.busy = true; this.error = '';
        this.client.createAssetType(this.typeForm).subscribe({
            next: () => { this.busy = false; this.notice = 'نوع دارایی جدید ثبت شد.'; this.typeForm = { categoryId: '', code: '', title: '', trackingMode: 'INDIVIDUAL' }; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    saveAsset(): void {
        this.busy = true; this.error = '';
        this.client.createAsset(this.assetForm).subscribe({
            next: () => { this.busy = false; this.notice = 'دارایی در موجودی ثبت شد.'; this.assetForm = { assetTypeId: '', code: '', title: '', serialNumber: '', quantityTotal: 1, location: '', purchaseCost: 0, appraisedValue: 0, isNonCash: false, acquisitionDate: '', acquisitionSource: '' }; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    saveFundingSource(): void {
        this.busy = true; this.error = '';
        this.client.createFundingSource(this.fundingForm).subscribe({
            next: () => { this.busy = false; this.notice = 'منبع مالی ثبت شد.'; this.fundingForm = { code: '', title: '', fiscalYear: '1405', approvedBudget: 0, receivedFunds: 0, notes: '' }; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    saveBudgetTx(): void {
        if (!this.txForm.fundingSourceId) return;
        this.busy = true; this.error = '';
        this.client.recordBudgetTx(this.txForm.fundingSourceId, this.txForm).subscribe({
            next: () => { this.busy = false; this.notice = 'تراکنش مالی ثبت شد.'; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    saveAllocation(): void {
        this.busy = true; this.error = '';
        this.client.createAllocation(this.allocForm).subscribe({
            next: () => { this.busy = false; this.notice = 'تخصیص بودجه و ظرفیت به واحد انجام شد.'; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    saveProgram(): void {
        this.busy = true; this.error = '';
        this.client.createProgram(this.progForm).subscribe({
            next: () => { this.busy = false; this.notice = 'طرح واگذاری ایجاد شد.'; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    changeProgramStatus(id: string, status: string): void {
        this.busy = true;
        this.client.updateProgramStatus(id, status).subscribe({
            next: () => { this.busy = false; this.notice = 'وضعیت طرح به‌روزرسانی شد.'; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    submitApp(): void {
        this.busy = true; this.error = '';
        this.client.submitApplication(this.appForm).subscribe({
            next: (res) => { this.busy = false; this.notice = `درخواست برای ${res.userName} (${res.organTitle || '-'}) ثبت شد.`; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    moveApp(id: string, status: string): void {
        this.busy = true; this.error = '';
        this.client.transitionApplication(id, { status }).subscribe({
            next: () => { this.busy = false; this.notice = `وضعیت درخواست به «${this.lookupLabel('applicationStatuses', status)}» تغییر یافت.`; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    saveContract(): void {
        this.busy = true; this.error = '';
        this.client.createContract(this.contractForm).subscribe({
            next: () => { this.busy = false; this.notice = 'سند / قرارداد ثبت شد.'; this.contractForm = { applicationId: '', docType: 'TRANSFER_AGREEMENT', title: '', docRef: '', signedAt: '', notes: '' }; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }
}

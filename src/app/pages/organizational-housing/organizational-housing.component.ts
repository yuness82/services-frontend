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
import { TableModule } from 'primeng/table';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { JalaliDateInputComponent } from '../../foundation/ui/jalali-date-input.component';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { jalaliDateOnly } from '../../foundation/ui/persian-presentation';
import { OrganizationalHousingClient } from './organizational-housing.client';

export type HousingTabKey =
    | 'dashboard'
    | 'estates'
    | 'inventory'
    | 'residents'
    | 'duration'
    | 'eligibility'
    | 'projects'
    | 'committee'
    | 'article31'
    | 'judicial'
    | 'handover'
    | 'reallocation'
    | 'notifications'
    | 'config'
    | 'audit';

@Component({
    standalone: true,
    imports: [
        CommonModule, FormsModule, RouterModule, ButtonModule, ChartModule,
        CheckboxModule, DropdownModule, InputNumberModule, InputTextModule,
        TableModule, PageFrameComponent, JalaliDateInputComponent,
    ],
    templateUrl: './organizational-housing.component.html',
    styleUrls: ['./organizational-housing.component.scss'],
})
export class OrganizationalHousingComponent implements OnInit {
    readonly navItems: Array<{ key: HousingTabKey; label: string; icon: string }> = [
        { key: 'dashboard', label: 'داشبورد مدیریتی', icon: 'pi pi-th-large' },
        { key: 'estates', label: 'کوی‌ها و مجتمع‌ها', icon: 'pi pi-building' },
        { key: 'inventory', label: 'موجودی واحدها', icon: 'pi pi-home' },
        { key: 'residents', label: 'ساکنین و پرونده سکونت', icon: 'pi pi-users' },
        { key: 'duration', label: 'ضوابط و محاسبه مدت', icon: 'pi pi-clock' },
        { key: 'eligibility', label: 'احراز صلاحیت و بازنشستگی', icon: 'pi pi-shield' },
        { key: 'projects', label: 'پروژه‌ها و فرم ج', icon: 'pi pi-map-marker' },
        { key: 'committee', label: 'کمیته ساماندهی', icon: 'pi pi-briefcase' },
        { key: 'article31', label: 'ابلاغ ماده ۳۱', icon: 'pi pi-envelope' },
        { key: 'judicial', label: 'پیگیری قضایی و تخلیه', icon: 'pi pi-book' },
        { key: 'handover', label: 'تحویل و بازرسی', icon: 'pi pi-check-square' },
        { key: 'reallocation', label: 'آماده واگذاری مجدد', icon: 'pi pi-refresh' },
        { key: 'notifications', label: 'اعلان‌ها و پیگیری‌ها', icon: 'pi pi-bell' },
        { key: 'config', label: 'تنظیمات و مهلت‌ها', icon: 'pi pi-cog' },
        { key: 'audit', label: 'تاریخچه و ممیزی', icon: 'pi pi-history' },
    ];

    activeTab: HousingTabKey = 'dashboard';
    loading = false;
    busy = false;
    error = '';
    notice = '';
    currencyUnit = 'ریال';

    options: any = {};
    dashboard: any = null;
    kpiCards: Array<{ key: string; label: string; value: string; icon: string; accent?: boolean; hint?: string }> = [];
    unitStatusChart: any = null;
    unitTypeChart: any = null;
    eligibilityChart: any = null;
    barOptions: any = null;
    doughnutOptions: any = null;

    housingTypes: any[] = [];
    estates: any[] = [];
    units: any[] = [];
    residences: any[] = [];
    durationRules: any[] = [];
    projects: any[] = [];
    properties: any[] = [];
    retirements: any[] = [];
    committeeCases: any[] = [];
    evictions: any[] = [];
    notifications: any[] = [];
    configs: any[] = [];
    auditLogs: any[] = [];

    estateForm: any = { code: '', name: '', city: '', province: '', address: '', managerName: '', contactInfo: '' };
    unitForm: any = { estateId: '', houseCode: '', building: '', floor: '', unitNumber: '', city: '', housingTypeId: '', areaSqm: null, bedrooms: null, monthlyRent: 0 };
    resForm: any = { unitId: '', userId: '', startDate: '', previousMonths: 0 };
    projForm: any = { userId: '', projectName: '', projectCode: '', city: '', facilityAmount: 0, status: 'RECEIVED_NOT_DELIVERED' };
    propForm: any = { userId: '', ownerRelation: 'SELF', propertyType: 'APARTMENT', city: '', areaSqm: null, formJStatus: 'GREEN' };
    retForm: any = { userId: '', scenarioCode: 'ART_110_4M', retirementDate: '', schoolYearAligned: false, hasSchoolChild: false, notes: '' };
    commForm: any = { residenceId: '', meetingNumber: '', meetingDate: '', decision: 'EXTENSION', newAuthorizedEndDate: '', rentAmount: null, deductionAmount: null, deductionMonths: null, reason: '' };
    unitSearch = '';

    private readonly numFmt = new Intl.NumberFormat('fa-IR');

    constructor(
        private readonly client: OrganizationalHousingClient,
        private readonly route: ActivatedRoute,
        private readonly router: Router,
    ) {}

    ngOnInit(): void {
        this.route.paramMap.subscribe((pm) => {
            const tab = (pm.get('tab') ?? 'dashboard') as HousingTabKey;
            if (this.navItems.some((n) => n.key === tab)) {
                this.activeTab = tab;
                this.loadTabData(tab);
            }
        });
        this.loadOptions();
    }

    loadAll(): void {
        this.loadTabData(this.activeTab);
    }

    private fetchList<T>(req$: { subscribe: (obs: any) => any }, assign: (rows: T[]) => void): void {
        req$.subscribe({ next: (rows: T[]) => assign(rows ?? []), error: () => {} });
    }

    private readonly tabLoaders: Record<HousingTabKey, () => void> = {
        dashboard: () => this.loadDashboard(),
        estates: () => this.fetchList(this.client.listEstates(), (r) => (this.estates = r)),
        inventory: () => {
            this.fetchList(this.client.listUnits(), (r) => (this.units = r));
            if (!this.estates.length) this.fetchList(this.client.listEstates(), (r) => (this.estates = r));
            if (!this.housingTypes.length) this.fetchList(this.client.listTypes(), (r) => (this.housingTypes = r));
        },
        reallocation: () => this.fetchList(this.client.listUnits(), (r) => (this.units = r)),
        residents: () => {
            this.fetchList(this.client.listResidences(), (r) => (this.residences = r));
            if (!this.units.length) this.fetchList(this.client.listUnits(), (r) => (this.units = r));
        },
        duration: () => this.fetchList(this.client.listDurationRules(), (r) => (this.durationRules = r)),
        eligibility: () => this.fetchList(this.client.listRetirements(), (r) => (this.retirements = r)),
        projects: () => {
            this.fetchList(this.client.listProjects(), (r) => (this.projects = r));
            this.fetchList(this.client.listProperties(), (r) => (this.properties = r));
        },
        committee: () => {
            this.fetchList(this.client.listCommittee(), (r) => (this.committeeCases = r));
            if (!this.residences.length) this.fetchList(this.client.listResidences(), (r) => (this.residences = r));
        },
        article31: () => this.fetchList(this.client.listEvictions(), (r) => (this.evictions = r)),
        judicial: () => this.fetchList(this.client.listEvictions(), (r) => (this.evictions = r)),
        handover: () => this.fetchList(this.client.listEvictions(), (r) => (this.evictions = r)),
        notifications: () => this.fetchList(this.client.listNotifications(), (r) => (this.notifications = r)),
        config: () => this.fetchList(this.client.listConfigs(), (r) => (this.configs = r)),
        audit: () => this.fetchList(this.client.listAudit(), (r) => (this.auditLogs = r)),
    };

    loadTabData(tab: HousingTabKey): void {
        this.tabLoaders[tab]?.();
    }

    private loadDashboard(): void {
        this.loading = true;
        this.client.dashboard().subscribe({
            next: (d) => {
                this.dashboard = d;
                this.kpiCards = [
                    { key: 'estates', label: 'کوی‌های سازمانی', value: this.formatNumber(d.totalEstates), icon: 'pi pi-building' },
                    { key: 'units', label: 'کل واحدهای مسکونی', value: this.formatNumber(d.totalUnits), icon: 'pi pi-home', accent: true, hint: `${this.formatNumber(d.occupiedUnits)} اشغال‌شده / ${this.formatNumber(d.availableUnits)} موجود` },
                    { key: 'ready', label: 'آماده واگذاری مجدد', value: this.formatNumber(d.readyForAllocationUnits), icon: 'pi pi-check-circle', accent: true, hint: `${this.formatNumber(d.underRepairUnits)} در دست تعمیر` },
                    { key: 'residents', label: 'ساکنین فعال', value: this.formatNumber(d.activeResidents), icon: 'pi pi-users', hint: `${this.formatNumber(d.eligibleResidents)} مجاز / ${this.formatNumber(d.ineligibleResidents)} غیرمجاز` },
                    { key: 'committee', label: 'در انتظار کمیته', value: this.formatNumber(d.pendingCommitteeCases), icon: 'pi pi-briefcase', hint: `${this.formatNumber(d.pendingReviews)} در انتظار بررسی` },
                    { key: 'art31', label: 'در انتظار ابلاغ ماده ۳۱', value: this.formatNumber(d.awaitingArticle31), icon: 'pi pi-envelope', hint: `${this.formatNumber(d.incompleteDocs)} نقص مدارک` },
                    { key: 'judicial', label: 'منتظر حکم قضایی', value: this.formatNumber(d.awaitingJudicialOrder), icon: 'pi pi-book', hint: `${this.formatNumber(d.pendingEvacuation)} منتظر تخلیه` },
                    { key: 'notifs', label: 'اعلان‌های خوانده‌نشده', value: this.formatNumber(d.unreadNotifications), icon: 'pi pi-bell', accent: true },
                ];
                this.buildCharts(d);
                this.loading = false;
            },
            error: (e) => { this.error = this.explain(e); this.loading = false; },
        });
    }

    switchTab(tab: HousingTabKey): void {
        this.activeTab = tab;
        this.error = '';
        this.notice = '';
        this.loadTabData(tab);
        void this.router.navigate(['/housing', tab]);
    }

    trackByKey(_i: number, item: { key: string }): string { return item.key; }
    formatNumber(v: unknown): string { return this.numFmt.format(Number(v ?? 0)); }
    formatDate(iso?: string | null): string { return iso ? jalaliDateOnly(iso) : '-'; }
    private explain(err: any): string { return err?.error?.message || apiErrorMessages(err).join(' ') || 'خطا در ارتباط با سرور'; }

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

    private buildCharts(d: any): void {
        const family = 'Vazirmatn, IRANSans, Tahoma, sans-serif';
        const legend = { position: 'bottom', rtl: true, labels: { color: '#334155', font: { family, size: 12 }, boxWidth: 12, padding: 12 } };
        const tooltip = { rtl: true, backgroundColor: '#0f2930', titleFont: { family, size: 12 }, bodyFont: { family, size: 12 }, padding: 10, cornerRadius: 8 };
        this.barOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend, tooltip }, scales: { x: { ticks: { color: '#475569', font: { family, size: 11 } }, grid: { display: false } }, y: { ticks: { color: '#64748b', font: { family, size: 11 } }, grid: { color: '#f1f5f9' } } } };
        this.doughnutOptions = { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend, tooltip } };
        const palette = ['#0f766e', '#14b8a6', '#155e75', '#f59e0b', '#6366f1', '#ef4444', '#64748b', '#ec4899'];

        const us = d.unitsByStatus ?? [];
        this.unitStatusChart = us.length ? { labels: us.map((x: any) => this.lookupLabel('unitStatuses', x.status)), datasets: [{ data: us.map((x: any) => x.count), backgroundColor: palette.slice(0, us.length), borderWidth: 2, borderColor: '#fff' }] } : null;

        const ut = d.unitsByType ?? [];
        this.unitTypeChart = ut.length ? { labels: ut.map((x: any) => x.title), datasets: [{ label: 'تعداد واحد', data: ut.map((x: any) => x.count), backgroundColor: palette.slice(0, ut.length), borderRadius: 6 }] } : null;

        const re = d.residencesByEligibility ?? [];
        this.eligibilityChart = re.length ? { labels: re.map((x: any) => this.lookupLabel('eligibilityStatuses', x.status)), datasets: [{ data: re.map((x: any) => x.count), backgroundColor: ['#0d9488', '#ef4444', '#f59e0b', '#6366f1'], borderWidth: 2, borderColor: '#fff' }] } : null;
    }

    get filteredUnits(): any[] {
        const q = this.unitSearch.trim().toLowerCase();
        if (!q) return this.units;
        return this.units.filter((u) => `${u.houseCode} ${u.estateName} ${u.building ?? ''} ${u.city ?? ''}`.toLowerCase().includes(q));
    }

    get readyUnits(): any[] { return this.units.filter((u) => u.status === 'READY_FOR_ALLOCATION'); }

    saveEstate(): void {
        this.busy = true; this.error = '';
        this.client.createEstate(this.estateForm).subscribe({
            next: () => { this.busy = false; this.notice = 'کوی سازمانی ثبت شد.'; this.estateForm = { code: '', name: '', city: '', province: '', address: '', managerName: '', contactInfo: '' }; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    saveUnit(): void {
        this.busy = true; this.error = '';
        this.client.createUnit(this.unitForm).subscribe({
            next: () => { this.busy = false; this.notice = 'واحد مسکونی ثبت شد.'; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    saveResident(): void {
        this.busy = true; this.error = '';
        this.client.assignResident(this.resForm).subscribe({
            next: (r) => { this.busy = false; this.notice = `ساکن ${r.userName} ثبت شد (مدت تعدیل‌شده: ${r.adjustedMonths} ماه).`; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    evaluateRes(id: string): void {
        this.busy = true; this.error = '';
        this.client.evaluateEligibility(id).subscribe({
            next: (r) => { this.busy = false; this.notice = `نتیجه احراز صلاحیت: ${this.lookupLabel('eligibilityStatuses', r.resultStatus)} (کد ${r.operationalCode})`; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    saveProject(): void {
        this.busy = true;
        this.client.addProject(this.projForm).subscribe({
            next: () => { this.busy = false; this.notice = 'پروژه مسکن ثبت شد.'; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    saveProperty(): void {
        this.busy = true;
        this.client.addProperty(this.propForm).subscribe({
            next: () => { this.busy = false; this.notice = 'اطلاعات مالکیت / فرم ج ثبت شد.'; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    saveRetirement(): void {
        this.busy = true;
        this.client.addRetirement(this.retForm).subscribe({
            next: () => { this.busy = false; this.notice = 'سابقه بازنشستگی ثبت شد.'; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    saveCommittee(): void {
        this.busy = true;
        this.client.recordCommittee(this.commForm).subscribe({
            next: () => { this.busy = false; this.notice = 'تصمیم کمیته ساماندهی ثبت و نهایی شد.'; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    advanceEviction(id: string, stage: string): void {
        this.busy = true;
        this.client.updateEviction(id, { stage }).subscribe({
            next: () => { this.busy = false; this.notice = `مرحله پرونده به «${this.lookupLabel('evictionStages', stage)}» تغییر یافت.`; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    saveConfig(c: any): void {
        this.busy = true;
        this.client.updateConfig(c.key, c.value).subscribe({
            next: () => { this.busy = false; this.notice = `تنظیم «${c.label}» ذخیره شد.`; this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }
}

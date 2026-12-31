import { CommonModule } from '@angular/common';
import { Component, OnInit, Optional } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { TreeNode } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { TableModule } from 'primeng/table';
import { TreeModule } from 'primeng/tree';
import { UserService } from '@/@services/user.service';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { JalaliDateInputComponent } from '../../foundation/ui/jalali-date-input.component';
import { jalaliDateOnly } from '../../foundation/ui/persian-presentation';
import { OrganizationalEventsClient } from './organizational-events.client';
import {
    downloadInvalidPersonnelXlsx,
    downloadPersonnelTemplateXlsx,
    parsePersonnelFile,
    splitPersonnelCodesInput,
} from './personnel-excel.util';

export type EventTabKey =
    | 'dashboard'
    | 'events'
    | 'audience'
    | 'activities'
    | 'points'
    | 'prizes'
    | 'participants'
    | 'draw'
    | 'winners'
    | 'fulfillment'
    | 'reports';

export interface EventNavItem {
    key: EventTabKey;
    label: string;
    icon: string;
}

@Component({
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        ButtonModule,
        ChartModule,
        CheckboxModule,
        DialogModule,
        DropdownModule,
        InputNumberModule,
        InputTextModule,
        InputTextareaModule,
        TableModule,
        TreeModule,
        PageFrameComponent,
        JalaliDateInputComponent,
    ],
    templateUrl: './organizational-events.component.html',
    styleUrls: ['./organizational-events.component.scss'],
})
export class OrganizationalEventsComponent implements OnInit {
    readonly navItems: EventNavItem[] = [
        { key: 'dashboard', label: 'داشبورد رویدادها', icon: 'pi pi-th-large' },
        { key: 'events', label: 'مدیریت رویدادها', icon: 'pi pi-calendar-plus' },
        { key: 'audience', label: 'مخاطبان هدف', icon: 'pi pi-users' },
        { key: 'activities', label: 'فعالیت‌ها و امتیازدهی', icon: 'pi pi-sliders-h' },
        { key: 'points', label: 'امتیازها و شانس‌ها', icon: 'pi pi-calculator' },
        { key: 'prizes', label: 'مدیریت جوایز و بودجه', icon: 'pi pi-gift' },
        { key: 'participants', label: 'ثبت‌نام و شرکت‌کنندگان', icon: 'pi pi-id-card' },
        { key: 'draw', label: 'اجرای قرعه‌کشی', icon: 'pi pi-refresh' },
        { key: 'winners', label: 'برندگان و ذخیره', icon: 'pi pi-star' },
        { key: 'fulfillment', label: 'تأیید و تحویل جوایز', icon: 'pi pi-check-square' },
        { key: 'reports', label: 'گزارش‌ها و تاریخچه', icon: 'pi pi-chart-bar' },
    ];

    activeTab: EventTabKey = 'dashboard';
    loading = false;
    busy = false;
    error = '';
    notice = '';
    currencyUnit = 'ریال';

    dashboard: any = null;
    kpiCards: Array<{ key: string; label: string; value: string; icon: string; accent?: boolean; hint?: string }> = [];
    dashboardSearch = '';
    budgetChartData: any = null;
    statusChartData: any = null;
    organChartData: any = null;
    fulfillmentChartData: any = null;
    prizeCategoryChartData: any = null;
    participationChartData: any = null;
    barChartOptions: any = null;
    horizontalBarOptions: any = null;
    doughnutChartOptions: any = null;
    recentActivityList: any[] = [];
    events: any[] = [];
    selectedEventId = '';
    selectedEvent: any = null;

    eventCategories: any[] = [];
    prizeCategories: any[] = [];
    externalSources: any[] = [];

    audienceRules: any[] = [];
    audiencePreview: { totalMatched: number; sample: any[]; source: string } | null = null;
    activities: any[] = [];
    operationLogs: any[] = [];
    participants: any[] = [];
    prizes: any[] = [];
    budgetTxs: any[] = [];
    draws: any[] = [];
    winners: any[] = [];
    auditLogs: any[] = [];

    eventForm: any = {
        code: '',
        title: '',
        description: '',
        categoryTitle: '',
        participationMode: 'OPT_IN',
        minPointsForChance: 1,
        pointsPerChance: 10,
        maxChances: 5,
        budgetApproved: 0,
        startAt: '',
        qualificationStartAt: '',
        qualificationDeadlineAt: '',
        registrationStartAt: '',
        registrationEndAt: '',
        autoEnrollmentCutoffAt: '',
        freezeDeadlineAt: '',
        drawAt: '',
        publishAt: '',
        lateVerificationPolicy: 'REJECT',
        scheduleReason: '',
    };

    audienceForm: any = { scopeType: 'MULTIPLE_ORGANS', organIdsText: '', userIdsText: '', operationCode: '', description: '' };
    audienceOrganNodes: TreeNode[] = [];
    selectedAudienceOrgans: TreeNode[] = [];
    includeSubUnits = false;
    selectedUserIds: string[] = [];
    selectedPersonnel: Array<{
        code: string;
        id: string;
        userName: string;
        organTitle: string | null;
        postTitle: string | null;
        alreadyRegistered: boolean;
    }> = [];
    manualUserIdInput = '';
    manualResolving = false;
    excelImporting = false;
    showExcelConfirmDialog = false;
    showSelectedPersonnelDialog = false;
    selectedPersonnelSearch = '';
    excelValidation: {
        fileName: string;
        validToAdd: Array<{
            code: string;
            id: string;
            userName: string;
            organTitle: string | null;
            postTitle: string | null;
            alreadyRegistered: boolean;
        }>;
        invalid: Array<{ code: string; reason: string }>;
        alreadyRegistered: Array<{
            code: string;
            id: string;
            userName: string;
            organTitle: string | null;
            postTitle: string | null;
        }>;
        inListDuplicates: number;
        total: number;
        validCount: number;
        newValidCount: number;
        invalidCount: number;
        alreadyRegisteredCount: number;
    } | null = null;
    lastInvalidRows: Array<{ code: string; reason: string }> = [];
    audienceTreeLoading = false;
    activityForm: any = { activityCode: '', title: '', pointValue: 10, isRepeatable: false, maxRepetitions: 1, sourceSystemCode: '' };
    externalSourceForm: any = { code: '', title: '' };
    lastGeneratedApiKey: { code: string; title: string; apiKey: string } | null = null;
    operationForm: any = { sourceSystemCode: 'INTERNAL', externalEventId: '', operationCode: '', userId: '', operationStatus: 'COMPLETED' };
    prizeForm: any = { categoryTitle: '', title: '', quantity: 1, estimatedUnitValue: 0, declaredValue: 0, isDonated: false, drawOrder: 1, reserveCount: 1, fulfillmentMethod: 'PHYSICAL' };
    budgetTxForm: any = { txType: 'APPROVE', amount: 0, reference: '', notes: '' };
    optInUserId = '';
    drawRerunReason = '';
    lastDrawResult: any = null;

    participationModes: Array<{ label: string; value: string }> = [];
    scopeTypes: Array<{ label: string; value: string }> = [];
    fulfillmentMethods: Array<{ label: string; value: string }> = [];
    budgetTxTypes: Array<{ label: string; value: string }> = [];
    operationStatuses: Array<{ label: string; value: string }> = [];
    eventStatuses: Array<{ label: string; value: string }> = [];
    raffleWorkflowStatuses: Array<{ label: string; value: string }> = [];
    auditActions: Array<{ label: string; value: string }> = [];
    auditEntityTypes: Array<{ label: string; value: string }> = [];

    private readonly numFmt = new Intl.NumberFormat('fa-IR');

    constructor(
        private readonly client: OrganizationalEventsClient,
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        @Optional() private readonly oauthUserService?: UserService,
    ) {}

    ngOnInit(): void {
        this.route.paramMap.subscribe((pm) => {
            const tab = (pm.get('tab') ?? 'dashboard') as EventTabKey;
            if (this.navItems.some((n) => n.key === tab)) {
                this.activeTab = tab;
                if (tab === 'audience' && !this.audienceOrganNodes.length) {
                    this.loadAudienceOrganTree();
                }
            }
        });
        this.loadOptions();
        this.loadAll();
    }

    private toOrganNodes(list: any[]): TreeNode[] {
        return (list ?? []).map((item: any) => ({
            key: String(item.id),
            label: String(item.title || item.name || item.id),
            data: item,
            leaf: false,
            children: [],
        }));
    }

    loadAudienceOrganTree(): void {
        if (!this.oauthUserService) return;
        this.audienceTreeLoading = true;
        this.oauthUserService.getVirtualOrgan().subscribe({
            next: (res: any) => {
                const list = Array.isArray(res) ? res : (res?.data ?? []);
                this.audienceOrganNodes = this.toOrganNodes(list);
                this.audienceTreeLoading = false;
            },
            error: () => { this.audienceTreeLoading = false; },
        });
    }

    onIncludeSubUnitsChange(): void {
        if (!this.selectedAudienceOrgans.length) return;
        if (this.includeSubUnits) {
            const expanded = new Map<string, TreeNode>();
            const addSubtree = (node: TreeNode) => {
                if (node.key != null) expanded.set(String(node.key), node);
                for (const child of node.children ?? []) {
                    addSubtree(child);
                }
            };
            for (const n of this.selectedAudienceOrgans) {
                addSubtree(n);
            }
            this.selectedAudienceOrgans = Array.from(expanded.values());
        } else {
            const selectedKeys = new Set(
                this.selectedAudienceOrgans.map((n) => String(n.key)),
            );
            const descendantKeys = new Set<string>();
            const markDescendants = (node: TreeNode, parentSelected: boolean) => {
                const key = String(node.key);
                if (parentSelected) {
                    descendantKeys.add(key);
                }
                const nextParentSelected = parentSelected || selectedKeys.has(key);
                for (const child of node.children ?? []) {
                    markDescendants(child, nextParentSelected);
                }
            };
            for (const root of this.audienceOrganNodes) {
                markDescendants(root, false);
            }
            this.selectedAudienceOrgans = this.selectedAudienceOrgans.filter(
                (n) => !descendantKeys.has(String(n.key)),
            );
        }
    }

    async onAudienceOrganExpand(event: { node: TreeNode }): Promise<void> {
        const node = event?.node;
        if (!node || node.leaf || (node.children && node.children.length) || !this.oauthUserService) return;
        const unitId = Number(node.data?.id ?? node.key);
        if (!Number.isFinite(unitId) || unitId <= 0) return;
        this.audienceTreeLoading = true;
        for (const permissionFilter of [1, 0]) {
            try {
                const res: any = await firstValueFrom(
                    this.oauthUserService.getVirtualByOrganIdAndPermissions({ id: unitId, permissionFilter }),
                );
                const list = (Array.isArray(res) ? res : (res?.data ?? [])).filter((x: any) => Number(x?.id) !== unitId);
                if (list.length) {
                    node.children = this.toOrganNodes(list);
                    node.leaf = false;
                    if (
                        this.includeSubUnits &&
                        this.selectedAudienceOrgans.some((n) => String(n.key) === String(node.key))
                    ) {
                        const existingKeys = new Set(this.selectedAudienceOrgans.map((n) => String(n.key)));
                        const newChildren = node.children.filter((c) => !existingKeys.has(String(c.key)));
                        if (newChildren.length) {
                            this.selectedAudienceOrgans = [...this.selectedAudienceOrgans, ...newChildren];
                        }
                    }
                    this.audienceOrganNodes = [...this.audienceOrganNodes];
                    this.audienceTreeLoading = false;
                    return;
                }
            } catch {}
        }
        node.children = [];
        node.leaf = true;
        this.audienceOrganNodes = [...this.audienceOrganNodes];
        this.audienceTreeLoading = false;
    }

    switchTab(tab: EventTabKey): void {
        this.activeTab = tab;
        this.error = '';
        this.notice = '';
        void this.router.navigate(['/events', tab]);
        if (tab === 'dashboard') this.loadDashboard();
        if (tab === 'audience' && !this.audienceOrganNodes.length) this.loadAudienceOrganTree();
        if (tab === 'winners' || tab === 'fulfillment') this.loadWinners();
        if (tab === 'reports') this.loadReports();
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

    loadOptions(): void {
        this.client.options().subscribe({
            next: (opt) => {
                this.eventCategories = opt.eventCategories ?? [];
                this.prizeCategories = opt.prizeCategories ?? [];
                this.externalSources = opt.externalSources ?? [];
                this.participationModes = opt.participationModes ?? [];
                this.scopeTypes = opt.scopeTypes ?? [];
                this.fulfillmentMethods = opt.fulfillmentMethods ?? [];
                this.budgetTxTypes = opt.budgetTxTypes ?? [];
                this.operationStatuses = opt.operationStatuses ?? [];
                this.eventStatuses = opt.eventStatuses ?? [];
                this.raffleWorkflowStatuses = opt.raffleWorkflowStatuses ?? [];
                this.auditActions = opt.auditActions ?? [];
                this.auditEntityTypes = opt.auditEntityTypes ?? [];
                this.currencyUnit = opt.currencyUnit || 'ریال';
                if (this.dashboard) {
                    this.buildDashboardCharts(this.dashboard);
                }
            },
            error: () => {},
        });
    }

    loadAll(): void {
        this.loadDashboard();
        this.loading = true;
        this.client.listEvents().subscribe({
            next: (rows) => {
                this.events = rows ?? [];
                this.loading = false;
                if (!this.selectedEventId && this.events.length) {
                    this.selectedEventId = this.events[0].id;
                }
                this.onEventSelect();
            },
            error: (e) => {
                this.error = this.explain(e);
                this.loading = false;
            },
        });
    }

    loadDashboard(): void {
        this.client.dashboard().subscribe({
            next: (d) => {
                this.dashboard = d;
                this.kpiCards = [
                    { key: 'total', label: 'کل رویدادها', value: this.formatNumber(d.totalEvents), icon: 'pi pi-calendar', hint: `${this.formatNumber(d.draftEvents ?? 0)} پیش‌نویس` },
                    { key: 'active', label: 'رویدادهای فعال', value: this.formatNumber(d.activeEvents), icon: 'pi pi-bolt', accent: true, hint: `${this.formatNumber(d.registrationOpenEvents ?? 0)} ثبت‌نام باز` },
                    { key: 'optin', label: 'مشارکت داوطلبانه', value: this.formatNumber(d.voluntaryParticipants), icon: 'pi pi-user-plus', hint: `${this.formatNumber(d.optInEvents ?? 0)} رویداد` },
                    { key: 'auto', label: 'ثبت‌نام خودکار', value: this.formatNumber(d.autoParticipants), icon: 'pi pi-sync', accent: true, hint: `${this.formatNumber(d.autoEnrollEvents ?? 0)} رویداد` },
                    { key: 'ops', label: 'عملیات تأییدشده', value: this.formatNumber(d.verifiedOperations), icon: 'pi pi-check-circle', hint: `${this.formatNumber(d.totalActivityPoints ?? 0)} امتیاز کل` },
                    { key: 'chances', label: 'کل شانس‌های قرعه‌کشی', value: this.formatNumber(d.totalChances), icon: 'pi pi-ticket', hint: `${this.formatNumber(d.winnersPendingApproval ?? 0)} برنده منتظر تأیید` },
                    { key: 'prizes', label: 'کل جوایز', value: this.formatNumber(d.totalPrizes), icon: 'pi pi-gift', hint: `${this.formatNumber(d.prizesPendingFulfillment ?? 0)} آماده/در حال تحویل` },
                    { key: 'budget', label: `مانده بودجه (${this.currencyUnit})`, value: this.formatNumber(d.budgetRemaining), icon: 'pi pi-wallet', accent: true, hint: `مصوب: ${this.formatNumber(d.budgetApproved ?? 0)}` },
                ];
                this.recentActivityList = d.recentActivity ?? [];
                this.buildDashboardCharts(d);
            },
            error: () => {},
        });
    }

    get filteredDashboardEvents(): any[] {
        const q = this.dashboardSearch.trim().toLowerCase();
        if (!q) return this.events;
        return this.events.filter(
            (e) =>
                String(e.title ?? '').toLowerCase().includes(q) ||
                String(e.code ?? '').toLowerCase().includes(q) ||
                this.statusLabel(e.status).toLowerCase().includes(q),
        );
    }

    budgetUsagePercent(ev: any): number {
        const approved = Number(ev?.budgetApproved ?? 0);
        if (approved <= 0) return 0;
        const used = Math.max(0, approved - Number(ev?.budgetRemaining ?? 0));
        return Math.min(100, Math.round((used / approved) * 100));
    }

    openEventFromDashboard(eventId: string, tab: EventTabKey = 'events'): void {
        this.selectedEventId = eventId;
        this.onEventSelect();
        this.switchTab(tab);
    }

    private buildDashboardCharts(d: any): void {
        const family = 'Vazirmatn, IRANSans, Tahoma, sans-serif';
        const commonLegend = {
            position: 'bottom',
            rtl: true,
            labels: { color: '#334155', font: { family, size: 12 }, boxWidth: 12, padding: 14 },
        };
        const commonTooltip = {
            rtl: true,
            backgroundColor: '#0f2930',
            titleFont: { family, size: 12 },
            bodyFont: { family, size: 12 },
            padding: 10,
            cornerRadius: 8,
        };

        this.barChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: commonLegend, tooltip: commonTooltip },
            scales: {
                x: { ticks: { color: '#475569', font: { family, size: 11 } }, grid: { display: false } },
                y: { ticks: { color: '#64748b', font: { family, size: 11 } }, grid: { color: '#f1f5f9' } },
            },
        };

        this.horizontalBarOptions = {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: commonLegend, tooltip: commonTooltip },
            scales: {
                x: { ticks: { color: '#64748b', font: { family, size: 11 } }, grid: { color: '#f1f5f9' } },
                y: { ticks: { color: '#334155', font: { family, size: 11 } }, grid: { display: false } },
            },
        };

        this.doughnutChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '62%',
            plugins: { legend: commonLegend, tooltip: commonTooltip },
        };

        const palette = ['#0f766e', '#14b8a6', '#155e75', '#f59e0b', '#6366f1', '#ec4899', '#64748b', '#ef4444'];

        const byBudget = d.budgetByEvent ?? [];
        this.budgetChartData = byBudget.length
            ? {
                  labels: byBudget.map((x: any) => (x.title?.length > 18 ? `${x.title.slice(0, 18)}…` : x.title)),
                  datasets: [
                      { label: 'مصوب', data: byBudget.map((x: any) => x.approved), backgroundColor: '#155e75', borderRadius: 6 },
                      { label: 'رزرو/تعهد/هزینه', data: byBudget.map((x: any) => x.reserved + x.committed + x.spent), backgroundColor: '#f59e0b', borderRadius: 6 },
                      { label: 'مانده', data: byBudget.map((x: any) => x.remaining), backgroundColor: '#0d9488', borderRadius: 6 },
                  ],
              }
            : null;

        const byStatus = d.eventsByStatus ?? [];
        this.statusChartData = byStatus.length
            ? {
                  labels: byStatus.map((x: any) => this.statusLabel(x.status)),
                  datasets: [{ data: byStatus.map((x: any) => x.count), backgroundColor: palette.slice(0, byStatus.length), borderWidth: 2, borderColor: '#ffffff' }],
              }
            : null;

        const byOrgan = d.participantsByOrgan ?? [];
        this.organChartData = byOrgan.length
            ? {
                  labels: byOrgan.map((x: any) => x.organTitle),
                  datasets: [
                      { label: 'تعداد شرکت‌کننده', data: byOrgan.map((x: any) => x.participantCount), backgroundColor: '#0f766e', borderRadius: 6 },
                      { label: 'کل شانس‌ها', data: byOrgan.map((x: any) => x.totalChances), backgroundColor: '#5eead4', borderRadius: 6 },
                  ],
              }
            : null;

        const byFulfill = d.fulfillmentSummary ?? [];
        this.fulfillmentChartData = byFulfill.length
            ? {
                  labels: byFulfill.map((x: any) => this.statusLabel(x.status)),
                  datasets: [{ data: byFulfill.map((x: any) => x.count), backgroundColor: ['#0d9488', '#f59e0b', '#6366f1', '#155e75', '#ef4444', '#64748b'], borderWidth: 2, borderColor: '#ffffff' }],
              }
            : null;

        const byPrize = d.prizesByCategory ?? [];
        this.prizeCategoryChartData = byPrize.length
            ? {
                  labels: byPrize.map((x: any) => x.categoryTitle),
                  datasets: [{ label: 'تعداد جایزه', data: byPrize.map((x: any) => x.totalQty), backgroundColor: palette.slice(0, byPrize.length), borderRadius: 6 }],
              }
            : null;

        const byPart = d.eventsByParticipation ?? [];
        this.participationChartData = byPart.length
            ? {
                  labels: byPart.map((x: any) => this.statusLabel(x.mode)),
                  datasets: [{ data: byPart.map((x: any) => x.count), backgroundColor: ['#0f766e', '#f59e0b'], borderWidth: 2, borderColor: '#ffffff' }],
              }
            : null;
    }

    onEventSelect(): void {
        this.selectedEvent = this.events.find((e) => e.id === this.selectedEventId) ?? null;
        if (!this.selectedEventId) return;
        this.client.listAudienceRules(this.selectedEventId).subscribe({ next: (r) => (this.audienceRules = r ?? []), error: () => {} });
        this.client.listActivities(this.selectedEventId).subscribe({ next: (r) => (this.activities = r ?? []), error: () => {} });
        this.client.listOperationLogs(this.selectedEventId).subscribe({ next: (r) => (this.operationLogs = r ?? []), error: () => {} });
        this.client.listParticipants(this.selectedEventId).subscribe({ next: (r) => (this.participants = r ?? []), error: () => {} });
        this.client.listPrizes(this.selectedEventId).subscribe({ next: (r) => (this.prizes = r ?? []), error: () => {} });
        this.client.listBudgetTxs(this.selectedEventId).subscribe({ next: (r) => (this.budgetTxs = r ?? []), error: () => {} });
        this.client.listDraws(this.selectedEventId).subscribe({ next: (r) => (this.draws = r ?? []), error: () => {} });
        this.loadWinners();
        this.loadReports();
    }

    loadWinners(): void {
        this.client.listWinners(this.selectedEventId || undefined).subscribe({ next: (r) => (this.winners = r ?? []), error: () => {} });
    }

    loadReports(): void {
        this.client.listAudit(this.selectedEventId || undefined).subscribe({ next: (r) => (this.auditLogs = r ?? []), error: () => {} });
    }

    createEvent(): void {
        this.busy = true;
        this.error = '';
        this.client.createEvent(this.eventForm).subscribe({
            next: (res) => {
                this.busy = false;
                this.notice = `رویداد «${res.title}» با موفقیت ایجاد شد.`;
                this.selectedEventId = res.id;
                this.loadAll();
            },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    saveSelectedEventSchedule(): void {
        if (!this.selectedEventId) return;
        this.busy = true;
        this.error = '';
        this.client.updateSchedule(this.selectedEventId, {
            startAt: this.eventForm.startAt || null,
            qualificationStartAt: this.eventForm.qualificationStartAt || null,
            qualificationDeadlineAt: this.eventForm.qualificationDeadlineAt || null,
            registrationStartAt: this.eventForm.registrationStartAt || null,
            registrationEndAt: this.eventForm.registrationEndAt || null,
            autoEnrollmentCutoffAt: this.eventForm.autoEnrollmentCutoffAt || null,
            freezeDeadlineAt: this.eventForm.freezeDeadlineAt || null,
            drawAt: this.eventForm.drawAt || null,
            publishAt: this.eventForm.publishAt || null,
            lateVerificationPolicy: this.eventForm.lateVerificationPolicy,
            reason: this.eventForm.scheduleReason || undefined,
        }).subscribe({
            next: () => {
                this.busy = false;
                this.notice = 'زمان‌بندی و مهلت‌های رویداد با موفقیت ذخیره و در تاریخچه ممیزی ثبت شد.';
                this.eventForm.scheduleReason = '';
                this.loadAll();
            },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    changeStatus(eventId: string, status: string): void {
        this.busy = true;
        this.error = '';
        this.client.transitionStatus(eventId, status).subscribe({
            next: () => {
                this.busy = false;
                this.notice = `وضعیت رویداد به ${this.statusLabel(status)} تغییر یافت.`;
                this.loadAll();
            },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    async addManualUserIds(): Promise<void> {
        const incoming = splitPersonnelCodesInput(this.manualUserIdInput);
        if (!incoming.length) return;
        await this.resolveAndHandleCodes(incoming, 'ورود دستی');
    }

    async onUserIdsPaste(event: ClipboardEvent): Promise<void> {
        const text = event.clipboardData?.getData('text') ?? '';
        if (!text || !/[\r\n\t,;،\s]/.test(text.trim())) return;
        event.preventDefault();
        const incoming = splitPersonnelCodesInput(text);
        if (!incoming.length) return;
        await this.resolveAndHandleCodes(incoming, 'متن پیست‌شده');
    }

    private async resolveAndHandleCodes(codes: string[], sourceLabel: string, fromExcel = false): Promise<void> {
        if (fromExcel) {
            this.excelImporting = true;
        } else {
            this.manualResolving = true;
        }
        this.error = '';
        this.notice = '';
        try {
            const res = await firstValueFrom(
                this.client.resolvePersonnelCodes(this.selectedEventId || undefined, codes),
            );
            const existingIds = new Set(this.selectedPersonnel.map((p) => p.id));
            const validToAdd = (res.valid ?? []).filter((v) => !v.alreadyRegistered && !existingIds.has(v.id));
            const inListDuplicates = (res.valid ?? []).filter((v) => !v.alreadyRegistered && existingIds.has(v.id)).length;
            const invalid = res.invalid ?? [];
            const alreadyRegistered = res.alreadyRegistered ?? [];

            this.lastInvalidRows = invalid;
            if (!fromExcel) {
                this.manualUserIdInput = '';
            }

            if (fromExcel && invalid.length > 0) {
                this.excelValidation = {
                    fileName: sourceLabel,
                    validToAdd,
                    invalid,
                    alreadyRegistered,
                    inListDuplicates,
                    total: res.summary?.total ?? codes.length,
                    validCount: res.summary?.validCount ?? 0,
                    newValidCount: validToAdd.length,
                    invalidCount: invalid.length,
                    alreadyRegisteredCount: alreadyRegistered.length,
                };
                this.showExcelConfirmDialog = true;
                return;
            }

            if (validToAdd.length) {
                this.selectedPersonnel = [...this.selectedPersonnel, ...validToAdd];
                this.syncSelectedUserIds();
            }

            const parts: string[] = [];
            if (validToAdd.length) {
                parts.push(`${this.formatNumber(validToAdd.length)} نفر معتبر اضافه شد`);
            }
            if (alreadyRegistered.length) {
                parts.push(`${this.formatNumber(alreadyRegistered.length)} نفر قبلاً در این رویداد ثبت شده‌اند`);
            }
            if (inListDuplicates) {
                parts.push(`${this.formatNumber(inListDuplicates)} نفر قبلاً در لیست فعلی بودند`);
            }
            if (invalid.length) {
                parts.push(`${this.formatNumber(invalid.length)} کد نامعتبر/یافت‌نشده`);
            }

            if (invalid.length && !validToAdd.length) {
                this.error = `${sourceLabel}: ${parts.join(' | ')}`;
            } else {
                this.notice = `${sourceLabel}: ${parts.join(' | ')}`;
            }

            if (alreadyRegistered.length && !fromExcel) {
                const names = alreadyRegistered.slice(0, 5).map((p) => `${p.userName} (${p.code})`).join('، ');
                this.notice += ` — قبلاً ثبت‌شده: ${names}${alreadyRegistered.length > 5 ? ' و ...' : ''}`;
            }
        } catch (err: any) {
            this.error = this.explain(err);
        } finally {
            this.excelImporting = false;
            this.manualResolving = false;
        }
    }

    confirmExcelImportValidOnly(): void {
        const v = this.excelValidation;
        if (!v) {
            this.showExcelConfirmDialog = false;
            return;
        }
        if (v.validToAdd.length) {
            const existingIds = new Set(this.selectedPersonnel.map((p) => p.id));
            const uniqueNew = v.validToAdd.filter((p) => !existingIds.has(p.id));
            this.selectedPersonnel = [...this.selectedPersonnel, ...uniqueNew];
            this.syncSelectedUserIds();
            this.notice = `از فایل «${v.fileName}» تعداد ${this.formatNumber(uniqueNew.length)} نفر معتبر اضافه شد${v.alreadyRegisteredCount ? ` | ${this.formatNumber(v.alreadyRegisteredCount)} نفر قبلاً ثبت شده بودند` : ''} | ${this.formatNumber(v.invalidCount)} کد اشتباه نادیده گرفته شد.`;
        } else {
            this.error = `هیچ کد پرسنلی جدید و معتبری برای افزودن در فایل «${v.fileName}» وجود نداشت.`;
        }
        this.showExcelConfirmDialog = false;
    }

    cancelExcelImport(): void {
        this.showExcelConfirmDialog = false;
        this.notice = 'ثبت اطلاعات فایل اکسل لغو شد.';
    }

    downloadInvalidExcel(): void {
        const rows = this.excelValidation?.invalid?.length
            ? this.excelValidation.invalid
            : this.lastInvalidRows;
        if (!rows.length) return;
        downloadInvalidPersonnelXlsx(rows);
    }

    private syncSelectedUserIds(): void {
        this.selectedUserIds = this.selectedPersonnel.map((p) => p.id);
    }

    get filteredSelectedPersonnel() {
        const q = this.selectedPersonnelSearch.trim().toLowerCase();
        if (!q) return this.selectedPersonnel;
        return this.selectedPersonnel.filter(
            (p) =>
                (p.userName || '').toLowerCase().includes(q) ||
                (p.code || '').toLowerCase().includes(q) ||
                (p.id || '').toLowerCase().includes(q) ||
                (p.organTitle || '').toLowerCase().includes(q) ||
                (p.postTitle || '').toLowerCase().includes(q),
        );
    }

    removeUserId(code: string): void {
        this.selectedPersonnel = this.selectedPersonnel.filter((p) => p.id !== code && p.code !== code);
        this.syncSelectedUserIds();
    }

    clearSelectedUserIds(): void {
        this.selectedPersonnel = [];
        this.selectedUserIds = [];
        this.manualUserIdInput = '';
        this.selectedPersonnelSearch = '';
        this.showSelectedPersonnelDialog = false;
        this.lastInvalidRows = [];
        this.excelValidation = null;
    }

    downloadPersonnelTemplate(): void {
        downloadPersonnelTemplateXlsx();
    }

    async onPersonnelExcelSelected(event: Event): Promise<void> {
        const input = event.target as HTMLInputElement;
        const file = input?.files?.[0];
        if (!file) return;
        this.error = '';
        this.notice = '';
        try {
            const codes = await parsePersonnelFile(file);
            if (!codes.length) {
                this.error = 'هیچ کد پرسنلی معتبری در فایل یافت نشد.';
                return;
            }
            await this.resolveAndHandleCodes(codes, file.name, true);
        } catch (err: any) {
            this.error = err?.message || 'خطا در خواندن فایل اکسل.';
        } finally {
            input.value = '';
        }
    }

    addAudienceRule(): void {
        if (!this.selectedEventId) return;
        const organIds = Array.from(
            new Set(
                (this.selectedAudienceOrgans ?? [])
                    .map((n) => Number(n?.data?.id ?? n?.key))
                    .filter((id) => Number.isFinite(id) && id > 0),
            ),
        );
        const userIds = [...this.selectedUserIds];
        if (!organIds.length && !userIds.length) {
            this.error = 'لطفاً حداقل یک واحد سازمانی از درخت انتخاب کنید یا کد پرسنلی وارد نمایید.';
            return;
        }
        const scopeType = !organIds.length
            ? 'SELECTED_USERS'
            : this.includeSubUnits
                ? 'ORGAN_SUBTREE'
                : organIds.length === 1
                    ? 'SINGLE_ORGAN'
                    : 'MULTIPLE_ORGANS';
        this.busy = true;
        this.error = '';
        this.client.addAudienceRule(this.selectedEventId, {
            scopeType,
            organIds,
            userIds,
            operationCode: this.audienceForm.operationCode || null,
            description: this.audienceForm.description || null,
        }).subscribe({
            next: () => {
                this.busy = false;
                const includedSub = this.includeSubUnits;
                this.selectedAudienceOrgans = [];
                this.includeSubUnits = false;
                this.clearSelectedUserIds();
                this.notice = !organIds.length
                    ? `قانون مخاطب هدف برای ${this.formatNumber(userIds.length)} کد پرسنلی منتخب ثبت شد.`
                    : includedSub
                        ? 'قانون مخاطب هدف برای واحدهای انتخاب‌شده به‌همراه تمام زیرمجموعه‌ها ثبت شد.'
                        : 'قانون مخاطب هدف فقط برای واحدهای انتخاب‌شده ثبت شد.';
                this.onEventSelect();
            },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    previewAudience(): void {
        if (!this.selectedEventId) return;
        this.client.previewAudience(this.selectedEventId).subscribe({
            next: (res) => (this.audiencePreview = res),
            error: (e) => (this.error = this.explain(e)),
        });
    }

    addActivity(): void {
        if (!this.selectedEventId) return;
        this.busy = true;
        this.client.addActivity(this.selectedEventId, this.activityForm).subscribe({
            next: () => {
                this.busy = false;
                this.notice = 'فعالیت جدید ثبت شد و در جدول پایین قابل مشاهده است.';
                this.activityForm = { activityCode: '', title: '', pointValue: 10, isRepeatable: false, maxRepetitions: 1, sourceSystemCode: '' };
                this.onEventSelect();
            },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    createExternalSource(): void {
        if (!this.externalSourceForm.code?.trim() || !this.externalSourceForm.title?.trim()) return;
        this.busy = true;
        this.error = '';
        this.client.createExternalSource(this.externalSourceForm).subscribe({
            next: (res) => {
                this.busy = false;
                this.lastGeneratedApiKey = res;
                this.notice = `سامانه مبدأ «${res.title}» ثبت شد. کلید API را همین الان کپی و ذخیره کنید (فقط یک‌بار نمایش داده می‌شود).`;
                this.externalSourceForm = { code: '', title: '' };
                this.loadOptions();
            },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    recordOperation(): void {
        if (!this.selectedEventId) return;
        this.busy = true;
        const payload = {
            ...this.operationForm,
            eventId: this.selectedEventId,
            externalEventId: this.operationForm.externalEventId || `OP-${Date.now()}`,
        };
        this.client.recordOperation(payload).subscribe({
            next: (res) => {
                this.busy = false;
                this.notice = res.duplicate
                    ? 'عملیات تکراری شناسایی شد.'
                    : `عملیات ثبت شد — امتیاز: ${res.totalPoints} | شانس: ${res.chances}`;
                this.onEventSelect();
                this.loadDashboard();
            },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    reverseOperation(opId: string): void {
        this.busy = true;
        this.client.reverseOperation(opId, 'اصلاح اداری').subscribe({
            next: () => { this.busy = false; this.notice = 'عملیات با موفقیت برگشت خورد و امتیازها بازمحاسبه شد.'; this.onEventSelect(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    registerOptIn(): void {
        if (!this.selectedEventId) return;
        this.busy = true;
        this.client.registerOptIn(this.selectedEventId, this.optInUserId.trim() || undefined).subscribe({
            next: () => { this.busy = false; this.notice = 'ثبت‌نام داوطلبانه با موفقیت انجام شد.'; this.optInUserId = ''; this.onEventSelect(); this.loadDashboard(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    addPrize(): void {
        if (!this.selectedEventId) return;
        this.busy = true;
        this.client.addPrize(this.selectedEventId, this.prizeForm).subscribe({
            next: () => { this.busy = false; this.notice = 'جایزه ثبت و در صورت نقدی بودن از بودجه رویداد رزرو شد.'; this.onEventSelect(); this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    addBudgetTx(): void {
        if (!this.selectedEventId) return;
        this.busy = true;
        this.client.addBudgetTx(this.selectedEventId, this.budgetTxForm).subscribe({
            next: () => { this.busy = false; this.notice = 'تراکنش بودجه رویداد ثبت شد.'; this.onEventSelect(); this.loadAll(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    freezeParticipants(): void {
        if (!this.selectedEventId) return;
        this.busy = true;
        this.client.freezeParticipants(this.selectedEventId).subscribe({
            next: (res) => {
                this.busy = false;
                this.notice = `لیست ${this.formatNumber(res.participantCount)} شرکت‌کننده منجمد شد (هش SHA-256 ثبت گردید).`;
                this.loadAll();
            },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    executeDraw(): void {
        if (!this.selectedEventId) return;
        this.busy = true;
        this.client.executeDraw(this.selectedEventId, this.drawRerunReason.trim() || undefined).subscribe({
            next: (res) => {
                this.busy = false;
                this.lastDrawResult = res;
                this.notice = `قرعه‌کشی امن با ${this.formatNumber(res.winners?.length ?? 0)} برنده اصلی و ذخیره انجام شد.`;
                this.loadAll();
            },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    approveWinner(winnerId: string, approve: boolean): void {
        this.busy = true;
        this.client.approveWinner(winnerId, approve).subscribe({
            next: () => { this.busy = false; this.notice = approve ? 'برنده تأیید شد.' : 'برنده رد صلاحیت شد.'; this.loadWinners(); this.loadDashboard(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    updateFulfillment(winnerId: string, status: string): void {
        this.busy = true;
        this.client.updateFulfillment(winnerId, { status }).subscribe({
            next: () => { this.busy = false; this.notice = 'وضعیت تحویل جایزه به‌روزرسانی شد.'; this.loadWinners(); this.loadDashboard(); },
            error: (e) => { this.busy = false; this.error = this.explain(e); },
        });
    }

    scopeLabel(scope: string): string {
        return this.scopeTypes.find((x) => x.value === scope)?.label ?? scope;
    }

    fulfillmentMethodLabel(method: string): string {
        return this.fulfillmentMethods.find((x) => x.value === method)?.label ?? method;
    }

    auditActionLabel(action: string): string {
        return this.auditActions.find((x) => x.value === action)?.label ?? action;
    }

    auditEntityLabel(entityType: string): string {
        return this.auditEntityTypes.find((x) => x.value === entityType)?.label ?? entityType;
    }

    statusLabel(s: string): string {
        const sources = [
            this.eventStatuses,
            this.operationStatuses,
            this.raffleWorkflowStatuses,
            this.participationModes,
            this.scopeTypes,
            this.fulfillmentMethods,
            this.budgetTxTypes,
        ];
        for (const list of sources) {
            const hit = list.find((x) => x.value === s);
            if (hit) return hit.label;
        }
        return s;
    }
}

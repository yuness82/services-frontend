import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { PaginatorModule } from 'primeng/paginator';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { JalaliDateInputComponent } from '../../foundation/ui/jalali-date-input.component';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { PersianTimestampPipe, jalaliDateOnly } from '../../foundation/ui/persian-presentation';
import { LoanAdministrationNavComponent } from '../../shared/loan-administration-nav.component';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { CatalogClient, CatalogRecord } from '../loan-catalog/catalog.client';
import { FormulaClient, FormulaVersion } from '../versioned-formulas/formula.client';
import { ScoringClient } from './scoring.client';
import { ScoringNavComponent } from './scoring-nav.component';
import { LoanSpecialWorkflowsClient } from '../loan-special-workflows/loan-special-workflows.client';

export type ScoringTab =
    | 'dashboard'
    | 'templates'
    | 'parameters'
    | 'rules'
    | 'periods'
    | 'executions'
    | 'results'
    | 'approvals'
    | 'reports';

@Component({
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        ButtonModule,
        DialogModule,
        PaginatorModule,
        ReferenceUiModule,
        PageFrameComponent,
        LoanAdministrationNavComponent,
        ScoringNavComponent,
        JalaliDateInputComponent,
        PersianTimestampPipe,
    ],
    templateUrl: './scoring.component.html',
    styleUrls: [
        '../../foundation/ui/application-workspace.scss',
        '../../foundation/ui/admin-workspace.scss',
        './scoring.component.scss',
    ],
})
export class ScoringComponent implements OnInit, OnDestroy {
    private readonly subs = new Subscription();
    readonly tabs: { id: ScoringTab; label: string; icon: string }[] = [
        { id: 'dashboard', label: 'داشبورد', icon: 'pi pi-home' },
        { id: 'templates', label: 'الگوهای امتیازبندی', icon: 'pi pi-copy' },
        { id: 'parameters', label: 'شاخص‌ها و وزن‌دهی', icon: 'pi pi-sliders-h' },
        { id: 'rules', label: 'قواعد و احراز صلاحیت', icon: 'pi pi-sitemap' },
        { id: 'periods', label: 'دوره‌های امتیازبندی', icon: 'pi pi-calendar' },
        { id: 'executions', label: 'اجرای امتیازبندی', icon: 'pi pi-play' },
        { id: 'results', label: 'نتایج متقاضیان', icon: 'pi pi-list' },
        { id: 'approvals', label: 'تأیید و اصلاحات', icon: 'pi pi-check-square' },
        { id: 'reports', label: 'گزارش‌ها', icon: 'pi pi-chart-bar' },
    ];

    activeTab: ScoringTab = 'dashboard';
    loading = false;
    busy = false;
    error = '';
    success = '';

    loanTypes: CatalogRecord[] = [];
    formulas: FormulaVersion[] = [];
    variables: any[] = [];
    variableSearch = '';

    // Dashboard
    dashboardData: any = null;

    // Templates & Versions
    templates: any[] = [];
    selectedVersionId = '';
    selectedVersion: any = null;
    newTemplate = {
        loanTypeId: '',
        title: '',
        description: '',
        maximumScore: 100,
        scoringMethod: 'weighted',
    };

    // Parameters
    editingParameters: any[] = [];

    // Rules & Eligibility & Rank
    selectedDetailId = '';
    editingRules: any[] = [];
    previewTestValue = '10';
    previewResult: any = null;
    editingEligibility: any[] = [];
    editingRankRules: any[] = [];

    // Periods
    periods: any[] = [];
    newPeriod = {
        loanTypeId: '',
        templateVersionId: '',
        periodTitle: '',
        startDate: '2026-03-21',
        endDate: '2026-06-21',
        evaluationDate: '2026-06-21',
        applicationDeadline: '2026-06-15',
        capacity: 50,
        allowOverlap: false,
        status: 'active',
    };

    // Executions
    executions: any[] = [];
    execPeriodId = '';
    recalcReason = '';

    // Results
    results: any[] = [];
    resultsTotal = 0;
    resultFilters: Record<string, any> = {
        loanTypeId: '',
        periodId: '',
        eligibilityStatus: '',
        approvalStatus: '',
        personnelNumber: '',
        applicationNumber: '',
        minScore: '',
        maxScore: '',
    };
    detailDialogVisible = false;
    resultDetail: any = null;
    overrideForm = {
        overrideType: 'total_score',
        newValue: '',
        reason: '',
    };

    // Approvals & Overrides
    overrides: any[] = [];
    approvals: any[] = [];
    pendingSkipApprovals: any[] = [];
    approvalForm = {
        targetType: 'period',
        targetId: '',
        stage: 'execution_review',
        action: 'approve',
        comment: '',
    };

    // Reports
    reportPeriodId = '';
    comparePeriodId = '';
    reportData: any = null;

    readonly scoringMethodOptions = [
        { label: 'امتیازبندی وزنی (مجموع اوزان ۱۰۰)', value: 'weighted' },
        { label: 'تجمیعی (مجموع امتیاز شاخص‌ها)', value: 'additive' },
        { label: 'سفارشی', value: 'custom' },
    ];
    readonly missingPolicyOptions = [
        { label: 'امتیاز صفر', value: 'zero' },
        { label: 'مسدودسازی محاسبه متقاضی', value: 'block' },
        { label: 'حذف شاخص و بازتوزیع وزن', value: 'exclude_renormalize' },
        { label: 'ارجاع به بررسی دستی', value: 'manual_review' },
    ];
    readonly normalizationOptions = [
        { label: 'بدون نرمال‌سازی', value: 'none' },
        { label: 'نرمال‌سازی Min-Max (۰ تا ۱۰۰)', value: 'min_max' },
        { label: 'نسبت به هدف', value: 'target' },
    ];
    readonly ruleTypeOptions = [
        { label: 'بازه‌ای (Range)', value: 'range' },
        { label: 'ثابت (Fixed)', value: 'fixed' },
        { label: 'پله‌ای (Step)', value: 'step' },
        { label: 'فرمولی (Formula)', value: 'formula' },
        { label: 'شرطی (Conditional)', value: 'conditional' },
        { label: 'معکوس (Inverse)', value: 'inverse' },
        { label: 'نسبی (Relative)', value: 'relative' },
    ];
    readonly conditionOps = [
        { label: 'مساوی (=)', value: 'eq' },
        { label: 'نامساوی (!=)', value: 'neq' },
        { label: 'بزرگ‌تر (>)', value: 'gt' },
        { label: 'بزرگ‌تر یا مساوی (>=)', value: 'gte' },
        { label: 'کوچک‌تر (<)', value: 'lt' },
        { label: 'کوچک‌تر یا مساوی (<=)', value: 'lte' },
        { label: 'در بازه (Between)', value: 'between' },
    ];
    readonly failureActionOptions = [
        { label: 'فاقد شرایط (Ineligible)', value: 'ineligible' },
        { label: 'نیازمند بررسی دستی', value: 'manual_review' },
        { label: 'نقص اطلاعات', value: 'missing_info' },
    ];
    readonly rankCriteriaOptions = [
        { label: 'طول مدت انتظار', value: 'waiting_period' },
        { label: 'سابقه خدمت', value: 'service_duration' },
        { label: 'تاریخ ثبت درخواست', value: 'submission_date' },
        { label: 'متغیر دلخواه', value: 'variable' },
    ];
    readonly directionOptions = [
        { label: 'نزولی (بیشترین اول)', value: 'DESC' },
        { label: 'صعودی (کمترین اول)', value: 'ASC' },
    ];
    readonly eligibilityStatusOptions = [
        { label: 'همه وضعیت‌ها', value: '' },
        { label: 'واجد شرایط', value: 'eligible' },
        { label: 'فاقد شرایط', value: 'ineligible' },
        { label: 'بررسی دستی', value: 'manual_review' },
        { label: 'نقص اطلاعات', value: 'missing_info' },
    ];
    readonly approvalStages = [
        { label: 'تأیید پیکربندی', value: 'configuration_approval' },
        { label: 'بررسی اجرای امتیازبندی', value: 'execution_review' },
        { label: 'بررسی کارشناسی', value: 'expert_review' },
        { label: 'تأیید مدیریت', value: 'manager_approval' },
        { label: 'نهایی‌سازی دوره', value: 'finalization' },
    ];

    constructor(
        private readonly client: ScoringClient,
        private readonly catalog: CatalogClient,
        private readonly formulaClient: FormulaClient,
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly workflowsClient: LoanSpecialWorkflowsClient,
    ) {}

    ngOnInit(): void {
        this.subs.add(
            this.route.paramMap.subscribe((params) => {
                const tab = params.get('tab') as ScoringTab | null;
                if (tab && this.tabs.some((t) => t.id === tab)) {
                    this.activeTab = tab;
                }
            }),
        );
        this.loadInitial();
    }

    ngOnDestroy(): void {
        this.subs.unsubscribe();
        Object.values(this.searchTimers).forEach((timer) => clearTimeout(timer));
        this.searchTimers = {};
    }

    trackByTab(_: number, item: { id: ScoringTab }): string {
        return item.id;
    }

    trackById(index: number, item: any): string | number {
        return item?.id ?? index;
    }

    trackByIndex(index: number): number {
        return index;
    }

    switchTab(tab: ScoringTab) {
        this.activeTab = tab;
        this.error = '';
        this.success = '';
        this.router.navigate(['/loan/configuration/scoring', tab]);
        if (tab === 'dashboard') this.loadDashboard();
        if (tab === 'templates') this.loadTemplatesPaged(1);
        if (tab === 'periods') this.loadPeriodsPaged(1);
        if (tab === 'executions') this.loadExecutionsPaged(1);
        if (tab === 'results') this.loadResults(1);
        if (tab === 'approvals') this.loadApprovals();
        if (tab === 'reports') this.loadReports();
    }

    private handleError(err: any) {
        this.busy = false;
        this.loading = false;
        this.error = apiErrorMessages(err).join(' ') || 'خطا در ارتباط با سرور.';
    }

    dateLabel(iso?: string) {
        return iso ? jalaliDateOnly(iso) : '—';
    }

    loadInitial() {
        this.loading = true;
        this.catalog.list('types', { offset: '0', limit: '100' }).subscribe({
            next: (r) => (this.loanTypes = r.items || []),
            error: () => {},
        });
        this.formulaClient.list().subscribe({
            next: (r) => (this.formulas = r.items || []),
            error: () => {},
        });
        this.loadVariables();
        this.loadDashboard();
        this.loadTemplates();
        this.loadTemplatesPaged(1);
        this.loadPeriods();
        this.loadPeriodsPaged(1);
    }

    loadVariables() {
        this.client.variables(this.variableSearch).subscribe({
            next: (vars) => (this.variables = vars || []),
            error: () => {},
        });
    }

    loadDashboard(page = this.dashboardPage.page, pageSize = this.dashboardPage.pageSize) {
        this.dashboardPage.page = page;
        this.dashboardPage.pageSize = pageSize;
        this.client.dashboard({ page, pageSize, search: this.dashboardSearch }).subscribe({
            next: (d) => {
                this.dashboardData = d;
                this.dashboardPage.total = d?.recentExecutionsTotal ?? (d?.recentExecutions?.length || 0);
                this.loading = false;
            },
            error: (e) => this.handleError(e),
        });
    }

    loadTemplates() {
        this.client.listTemplates().subscribe({
            next: (rows) => {
                this.templates = rows || [];
                for (const t of this.templates) {
                    if (!this.templateSelectedVersion[t.id] && t.versions?.length) {
                        this.templateSelectedVersion[t.id] = t.versions[0].id;
                    }
                }
                if (!this.selectedVersionId && this.templates.length && this.templates[0].versions?.length) {
                    this.selectVersion(this.templates[0].versions[0].id);
                }
            },
            error: (e) => this.handleError(e),
        });
    }

    templateSelectedVersion: Record<string, string> = {};
    templateSearch = '';
    dashboardSearch = '';
    periodSearch = '';
    executionSearch = '';
    resultSearch = '';
    overrideSearch = '';
    reportSearch = '';

    dashboardPage = { page: 1, pageSize: 10, total: 0 };
    reportPage = { page: 1, pageSize: 10, total: 0 };

    pagedTemplates: any[] = [];
    templatePage = { page: 1, pageSize: 6, total: 0 };

    pagedPeriods: any[] = [];
    periodPage = { page: 1, pageSize: 10, total: 0 };

    pagedExecutions: any[] = [];
    executionPage = { page: 1, pageSize: 10, total: 0 };

    resultPage = { page: 1, pageSize: 15, total: 0 };

    pagedOverrides: any[] = [];
    overridePage = { page: 1, pageSize: 10, total: 0 };

    private searchTimers: Record<string, any> = {};

    scheduleSearch(key: 'dashboard' | 'templates' | 'periods' | 'executions' | 'results' | 'overrides' | 'reports') {
        clearTimeout(this.searchTimers[key]);
        this.searchTimers[key] = setTimeout(() => {
            if (key === 'dashboard') this.loadDashboard(1);
            if (key === 'templates') this.loadTemplatesPaged(1);
            if (key === 'periods') this.loadPeriodsPaged(1);
            if (key === 'executions') this.loadExecutionsPaged(1);
            if (key === 'results') this.loadResults(1);
            if (key === 'overrides') this.loadOverridesPaged(1);
            if (key === 'reports') this.loadReports(1);
        }, 300);
    }

    loadTemplatesPaged(page = this.templatePage.page, pageSize = this.templatePage.pageSize) {
        this.templatePage.page = page;
        this.templatePage.pageSize = pageSize;
        this.client.listTemplatesPaged({ page, pageSize, search: this.templateSearch }).subscribe({
            next: (res) => {
                this.pagedTemplates = res.items || [];
                this.templatePage.total = res.total || 0;
                for (const t of this.pagedTemplates) {
                    if (!this.templateSelectedVersion[t.id] && t.versions?.length) {
                        this.templateSelectedVersion[t.id] = t.versions[0].id;
                    }
                }
            },
            error: (e) => this.handleError(e),
        });
    }

    loadPeriodsPaged(page = this.periodPage.page, pageSize = this.periodPage.pageSize) {
        this.periodPage.page = page;
        this.periodPage.pageSize = pageSize;
        this.client.listPeriodsPaged({ page, pageSize, search: this.periodSearch }).subscribe({
            next: (res) => {
                this.pagedPeriods = res.items || [];
                this.periodPage.total = res.total || 0;
            },
            error: (e) => this.handleError(e),
        });
    }

    loadExecutionsPaged(page = this.executionPage.page, pageSize = this.executionPage.pageSize) {
        this.executionPage.page = page;
        this.executionPage.pageSize = pageSize;
        this.client
            .listExecutionsPaged({ page, pageSize, search: this.executionSearch, periodId: this.execPeriodId || undefined })
            .subscribe({
                next: (res) => {
                    this.pagedExecutions = res.items || [];
                    this.executionPage.total = res.total || 0;
                },
                error: (e) => this.handleError(e),
            });
    }

    loadOverridesPaged(page = this.overridePage.page, pageSize = this.overridePage.pageSize) {
        this.overridePage.page = page;
        this.overridePage.pageSize = pageSize;
        this.client.listOverridesPaged({ page, pageSize, search: this.overrideSearch }).subscribe({
            next: (res) => {
                this.pagedOverrides = res.items || [];
                this.overridePage.total = res.total || 0;
            },
            error: () => {},
        });
    }

    onPaginatorChange(
        kind: 'dashboard' | 'templates' | 'periods' | 'executions' | 'results' | 'overrides' | 'reports',
        event: { page?: number; rows?: number },
    ) {
        const nextPage = (event.page ?? 0) + 1;
        const rows = event.rows ?? 10;
        if (kind === 'dashboard') this.loadDashboard(nextPage, rows);
        if (kind === 'templates') this.loadTemplatesPaged(nextPage, rows);
        if (kind === 'periods') this.loadPeriodsPaged(nextPage, rows);
        if (kind === 'executions') this.loadExecutionsPaged(nextPage, rows);
        if (kind === 'results') this.loadResults(nextPage, rows);
        if (kind === 'overrides') this.loadOverridesPaged(nextPage, rows);
        if (kind === 'reports') this.loadReports(nextPage, rows);
    }

    versionOptions(t: any): { label: string; value: string }[] {
        const versions = Array.isArray(t?.versions) ? t.versions : [];
        return versions.map((v: any) => ({
            label: `نسخه ${v.versionNumber} — ${this.versionStatusLabel(v.status)}`,
            value: v.id,
        }));
    }

    scoringMethodLabel(method?: string): string {
        return this.scoringMethodOptions.find((o) => o.value === method)?.label || method || '—';
    }

    selectVersion(versionId: string) {
        if (!versionId) return;
        this.selectedVersionId = versionId;
        this.client.getTemplateVersion(versionId).subscribe({
            next: (ver) => {
                this.selectedVersion = ver;
                this.editingParameters = (ver.details || []).map((d: any) => ({ ...d }));
                this.editingEligibility = (ver.eligibilityRules || []).map((e: any) => ({
                    ...e,
                    conditionExpression: e.conditionExpression || { op: 'gte', value: '0' },
                }));
                this.editingRankRules = (ver.rankRules || []).map((rk: any) => ({ ...rk }));
                if (this.editingParameters.length) {
                    this.selectDetailForRules(this.editingParameters[0].id);
                } else {
                    this.selectedDetailId = '';
                    this.editingRules = [];
                }
            },
            error: (e) => this.handleError(e),
        });
    }

    createTemplate() {
        this.busy = true;
        this.error = '';
        this.client.createTemplate(this.newTemplate).subscribe({
            next: (res) => {
                this.busy = false;
                this.success = 'الگوی امتیازبندی جدید ایجاد شد.';
                this.newTemplate.title = '';
                this.newTemplate.description = '';
                this.loadTemplates();
                if (res?.versionId) this.selectVersion(res.versionId);
            },
            error: (e) => this.handleError(e),
        });
    }

    duplicateTemplate(id: string) {
        this.busy = true;
        this.client.duplicateTemplate(id).subscribe({
            next: () => {
                this.busy = false;
                this.success = 'الگو با موفقیت کپی شد.';
                this.loadTemplates();
            },
            error: (e) => this.handleError(e),
        });
    }

    toggleTemplateStatus(t: any) {
        this.busy = true;
        const nextStatus = t.status === 'active' ? 'inactive' : 'active';
        this.client.updateTemplate(t.id, { status: nextStatus }).subscribe({
            next: () => {
                this.busy = false;
                this.success = 'وضعیت الگو به‌روزرسانی شد.';
                this.loadTemplates();
            },
            error: (e) => this.handleError(e),
        });
    }

    createNewVersion(templateId: string) {
        this.busy = true;
        this.client.createVersion(templateId).subscribe({
            next: (res) => {
                this.busy = false;
                this.success = `نسخه ${res.versionNumber} ایجاد شد.`;
                this.loadTemplates();
                if (res?.versionId) this.selectVersion(res.versionId);
            },
            error: (e) => this.handleError(e),
        });
    }

    transitionVersion(action: 'submit' | 'approve' | 'reject') {
        if (!this.selectedVersionId) return;
        this.busy = true;
        this.client.transitionVersion(this.selectedVersionId, action).subscribe({
            next: () => {
                this.busy = false;
                this.success = 'وضعیت نسخه الگو به‌روزرسانی شد.';
                this.loadTemplates();
                this.selectVersion(this.selectedVersionId);
            },
            error: (e) => this.handleError(e),
        });
    }

    get totalActiveWeight(): number {
        return this.editingParameters
            .filter((p) => p.isActive !== false)
            .reduce((sum, p) => sum + (Number(p.weight) || 0), 0);
    }

    isVariableAdded(variableId: number): boolean {
        return this.editingParameters.some((p) => Number(p.loanVariableId) === Number(variableId));
    }

    addVariableParameter(v: any) {
        if (this.editingParameters.some((p) => Number(p.loanVariableId) === Number(v.id))) return;
        this.editingParameters = [
            ...this.editingParameters,
            {
                loanVariableId: v.id,
                variableTitle: v.title,
                variableToken: v.token,
                formulaVersionId: null,
                weight: 0,
                minimumScore: 0,
                maximumScore: 100,
                normalizationMode: 'none',
                normMin: null,
                normMax: null,
                isRequired: true,
                missingValuePolicy: 'zero',
                displayOrder: this.editingParameters.length + 1,
                isActive: true,
            },
        ];
    }

    removeParameter(idx: number) {
        this.editingParameters = this.editingParameters.filter((_, i) => i !== idx);
    }

    saveParameters() {
        if (!this.selectedVersionId) return;
        this.busy = true;
        this.error = '';
        this.client.saveParameters(this.selectedVersionId, this.editingParameters).subscribe({
            next: () => {
                this.busy = false;
                this.success = 'شاخص‌ها و وزن‌های الگو ذخیره شدند.';
                this.selectVersion(this.selectedVersionId);
            },
            error: (e) => this.handleError(e),
        });
    }

    selectDetailForRules(detailId: string) {
        this.selectedDetailId = detailId;
        const found = (this.selectedVersion?.details || []).find((d: any) => d.id === detailId);
        this.editingRules = (found?.rules || []).map((r: any) => ({
            ...r,
            conditionExpression: r.conditionExpression || { op: 'gte', value: '0' },
        }));
        this.previewResult = null;
    }

    addRule() {
        this.editingRules = [
            ...this.editingRules,
            {
                ruleType: 'range',
                minValue: 0,
                maxValue: 10,
                stepSize: 1,
                score: 50,
                formulaVersionId: null,
                conditionExpression: { op: 'gte', value: '0' },
                priority: this.editingRules.length + 1,
                isActive: true,
            },
        ];
    }

    removeRule(idx: number) {
        this.editingRules = this.editingRules.filter((_, i) => i !== idx);
    }

    previewRules() {
        if (!this.selectedDetailId) return;
        this.busy = true;
        this.client
            .previewDetailRules(this.selectedDetailId, {
                rules: this.editingRules,
                testValue: this.previewTestValue,
            })
            .subscribe({
                next: (res) => {
                    this.busy = false;
                    this.previewResult = res;
                },
                error: (e) => this.handleError(e),
            });
    }

    saveRules() {
        if (!this.selectedDetailId) return;
        this.busy = true;
        this.error = '';
        this.client.saveDetailRules(this.selectedDetailId, this.editingRules).subscribe({
            next: () => {
                this.busy = false;
                this.success = 'قواعد امتیازبندی شاخص ذخیره شدند.';
                this.selectVersion(this.selectedVersionId);
            },
            error: (e) => this.handleError(e),
        });
    }

    addEligibilityRule() {
        this.editingEligibility = [
            ...this.editingEligibility,
            {
                ruleTitle: '',
                loanVariableId: this.variables[0]?.id ?? null,
                formulaVersionId: null,
                conditionExpression: { op: 'gte', value: '1' },
                failureAction: 'ineligible',
                priority: this.editingEligibility.length + 1,
                isActive: true,
            },
        ];
    }

    saveEligibilityRules() {
        if (!this.selectedVersionId) return;
        this.busy = true;
        this.client.saveEligibilityRules(this.selectedVersionId, this.editingEligibility).subscribe({
            next: () => {
                this.busy = false;
                this.success = 'شرایط احراز صلاحیت ذخیره شدند.';
                this.selectVersion(this.selectedVersionId);
            },
            error: (e) => this.handleError(e),
        });
    }

    addRankRule() {
        this.editingRankRules = [
            ...this.editingRankRules,
            {
                criteriaKey: 'waiting_period',
                loanVariableId: null,
                direction: 'DESC',
                priority: this.editingRankRules.length + 1,
                isActive: true,
            },
        ];
    }

    saveRankRules() {
        if (!this.selectedVersionId) return;
        this.busy = true;
        this.client.saveRankRules(this.selectedVersionId, this.editingRankRules).subscribe({
            next: () => {
                this.busy = false;
                this.success = 'قواعد شکستن تساوی و رتبه‌بندی ذخیره شدند.';
                this.selectVersion(this.selectedVersionId);
            },
            error: (e) => this.handleError(e),
        });
    }

    // ───────── Periods ─────────
    get allTemplateVersions(): any[] {
        const out: any[] = [];
        for (const t of this.templates) {
            for (const v of t.versions || []) {
                out.push({
                    id: v.id,
                    label: `${t.title} · نسخه ${v.versionNumber} (${this.versionStatusLabel(v.status)})`,
                });
            }
        }
        return out;
    }

    loadPeriods() {
        this.client.listPeriods().subscribe({
            next: (rows) => {
                this.periods = rows || [];
                if (!this.execPeriodId && this.periods.length) this.execPeriodId = this.periods[0].id;
                if (!this.reportPeriodId && this.periods.length) this.reportPeriodId = this.periods[0].id;
            },
            error: () => {},
        });
    }

    createPeriod() {
        this.busy = true;
        this.error = '';
        this.client.createPeriod(this.newPeriod).subscribe({
            next: () => {
                this.busy = false;
                this.success = 'دوره امتیازبندی جدید ثبت شد.';
                this.newPeriod.periodTitle = '';
                this.loadPeriods();
            },
            error: (e) => this.handleError(e),
        });
    }

    triggerExecution(type: 'initial' | 'recalculation') {
        if (!this.execPeriodId) return;
        if (type === 'recalculation') {
            const ok = window.confirm(
                'هشدار تأییدی: در صورت وجود چرخه انتخاب بودجه‌محور یا رزرو بودجه فعال برای این دوره، بازمحاسبه امتیاز ممکن است نیاز به بازبینی چرخه انتخاب داشته باشد. آیا از اجرای مجدد مطمئن هستید؟',
            );
            if (!ok) return;
        }
        this.busy = true;
        this.error = '';
        this.client
            .executePeriod(this.execPeriodId, {
                executionType: type,
                recalculationReason: this.recalcReason,
            })
            .subscribe({
                next: (res) => {
                    this.busy = false;
                    this.success = `اجرای امتیازبندی شماره ${res.executionNumber} در صف پردازش قرار گرفت.`;
                    this.recalcReason = '';
                    setTimeout(() => this.loadExecutions(), 700);
                },
                error: (e) => this.handleError(e),
            });
    }

    loadExecutions() {
        this.loadExecutionsPaged(1);
    }

    cancelExecution(id: string) {
        this.busy = true;
        this.client.cancelExecution(id).subscribe({
            next: () => {
                this.busy = false;
                this.success = 'درخواست لغو اجرا ثبت شد.';
                this.loadExecutions();
            },
            error: (e) => this.handleError(e),
        });
    }

    // ───────── Results ─────────
    loadResults(page = this.resultPage.page, pageSize = this.resultPage.pageSize) {
        this.resultPage.page = page;
        this.resultPage.pageSize = pageSize;
        this.client
            .listResults({
                ...this.resultFilters,
                page,
                pageSize,
                search: this.resultSearch,
            })
            .subscribe({
                next: (res) => {
                    this.results = res.items || [];
                    this.resultsTotal = res.total || 0;
                    this.resultPage.total = res.total || 0;
                },
                error: (e) => this.handleError(e),
            });
    }

    openResultDetail(row: any) {
        this.busy = true;
        this.client.getResultDetail(row.id).subscribe({
            next: (d) => {
                this.busy = false;
                this.resultDetail = d;
                this.overrideForm = { overrideType: 'total_score', newValue: String(d.result?.effectiveScore ?? d.result?.total_score ?? ''), reason: '' };
                this.detailDialogVisible = true;
            },
            error: (e) => this.handleError(e),
        });
    }

    submitOverride() {
        if (!this.resultDetail?.result?.id) return;
        this.busy = true;
        this.client.proposeOverride(this.resultDetail.result.id, this.overrideForm).subscribe({
            next: () => {
                this.busy = false;
                this.success = 'درخواست اصلاح دستی با موفقیت ثبت و به صف تأیید ارسال شد.';
                this.openResultDetail({ id: this.resultDetail.result.id });
            },
            error: (e) => this.handleError(e),
        });
    }

    exportResultsCsv() {
        const headers = ['رتبه', 'شماره پرسنلی', 'نام متقاضی', 'شماره درخواست', 'نوع وام', 'امتیاز کل', 'امتیاز نهایی', 'صلاحیت', 'وضعیت ظرفیت', 'وضعیت تأیید'];
        const lines = [headers.join(',')];
        for (const r of this.results) {
            lines.push(
                [
                    r.finalRank ?? '-',
                    r.personnelNumber,
                    `"${(r.applicantName || '').replace(/"/g, '""')}"`,
                    r.applicationNumber,
                    `"${(r.loanTypeTitle || '').replace(/"/g, '""')}"`,
                    r.totalScore,
                    r.effectiveScore,
                    this.eligibilityLabel(r.eligibilityStatus),
                    this.capacityLabel(r.capacityStatus),
                    this.approvalLabel(r.approvalStatus),
                ].join(','),
            );
        }
        const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `loan-scoring-results.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }

    // ───────── Approvals & Overrides ─────────
    loadApprovals() {
        this.loadOverridesPaged(1);
        this.client.listApprovals().subscribe({
            next: (rows) => (this.approvals = rows || []),
            error: () => {},
        });
        this.workflowsClient.listPendingSkipApprovals().subscribe({
            next: (rows) => (this.pendingSkipApprovals = rows || []),
            error: () => (this.pendingSkipApprovals = []),
        });
    }

    decideSkipFromApprovals(candidateId: string, approve: boolean) {
        this.busy = true;
        this.workflowsClient.decideSkipApproval(candidateId, { approve }).subscribe({
            next: () => {
                this.busy = false;
                this.success = approve
                    ? 'عبور تأیید و مبلغ کامل تسهیلات رزرو شد.'
                    : 'عبور رد شد و وضعیت کاندیدا به‌روزرسانی گردید.';
                this.loadApprovals();
            },
            error: (e) => this.handleError(e),
        });
    }

    decideOverride(id: string, approve: boolean) {
        this.busy = true;
        this.client.decideOverride(id, approve).subscribe({
            next: () => {
                this.busy = false;
                this.success = approve ? 'اصلاح دستی تأیید و اعمال شد.' : 'اصلاح دستی رد شد.';
                this.loadApprovals();
            },
            error: (e) => this.handleError(e),
        });
    }

    submitApprovalAction() {
        if (!this.approvalForm.targetId) return;
        this.busy = true;
        this.client.processApproval(this.approvalForm).subscribe({
            next: () => {
                this.busy = false;
                this.success = 'تصمیم گردش کار تأیید با موفقیت ثبت شد.';
                this.approvalForm.comment = '';
                this.loadApprovals();
                this.loadPeriods();
            },
            error: (e) => this.handleError(e),
        });
    }

    // ───────── Reports ─────────
    loadReports(page = this.reportPage.page, pageSize = this.reportPage.pageSize) {
        this.reportPage.page = page;
        this.reportPage.pageSize = pageSize;
        this.client
            .reports(this.reportPeriodId || undefined, this.comparePeriodId || undefined, {
                page,
                pageSize,
                search: this.reportSearch,
            })
            .subscribe({
                next: (d) => {
                    this.reportData = d;
                    this.reportPage.total = d?.periodsTotal ?? (d?.periodsSummary?.length || 0);
                },
                error: (e) => this.handleError(e),
            });
    }

    printReport() {
        window.print();
    }

    // ───────── Labels ─────────
    versionStatusLabel(s: string) {
        return s === 'approved' ? 'تأییدشده' : s === 'pending_approval' ? 'در انتظار تأیید' : s === 'rejected' ? 'ردشده' : 'پیش‌نویس';
    }

    eligibilityLabel(s: string) {
        return s === 'eligible' ? 'واجد شرایط' : s === 'ineligible' ? 'فاقد شرایط' : s === 'manual_review' ? 'بررسی دستی' : 'نقص اطلاعات';
    }

    capacityLabel(s: string) {
        return s === 'within_capacity' ? 'منتخب ظرفیت' : s === 'outside_capacity' ? 'خارج از ظرفیت' : 'فاقد شرایط';
    }

    approvalLabel(s: string) {
        return s === 'approved' ? 'تأییدشده' : s === 'rejected' ? 'ردشده' : s === 'returned' ? 'عودت‌شده' : 'در انتظار بررسی';
    }

    periodStatusLabel(s: string) {
        const map: Record<string, string> = {
            draft: 'پیش‌نویس',
            scheduled: 'زمان‌بندی‌شده',
            active: 'فعال',
            processing: 'در حال پردازش',
            completed: 'تکمیل‌شده',
            pending_approval: 'در انتظار تأیید',
            finalized: 'نهایی‌شده',
            cancelled: 'لغوشده',
        };
        return map[s] || s || '—';
    }

    executionTypeLabel(t: string) {
        return t === 'initial'
            ? 'اجرای اولیه'
            : t === 'recalculation'
              ? 'بازمحاسبه مجدد'
              : t === 'retry_failed'
                ? 'تلاش مجدد خطاها'
                : t || '—';
    }

    executionStatusLabel(s: string) {
        return s === 'completed'
            ? 'تکمیل‌شده'
            : s === 'running'
              ? 'در حال اجرا'
              : s === 'queued'
                ? 'در صف انتظار'
                : s === 'failed'
                  ? 'ناموفق'
                  : s === 'cancelled'
                    ? 'لغوشده'
                    : s || '—';
    }
}

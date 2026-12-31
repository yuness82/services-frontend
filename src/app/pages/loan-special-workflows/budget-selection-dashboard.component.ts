import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TabViewModule } from 'primeng/tabview';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { jalaliDateOnly } from '../../foundation/ui/persian-presentation';
import { LoanSpecialWorkflowsClient } from './loan-special-workflows.client';
import { ScoringNavComponent } from '../loan-scoring/scoring-nav.component';

interface CandidateDraft {
    applicationId: string;
    beneficiaryUserId: string;
    beneficiaryName: string;
    originalScore: number;
    originalRank: number;
    applicantRequestedAmount: number;
    effectiveAmount: number;
    eligible: boolean;
}

@Component({
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        ButtonModule,
        DialogModule,
        DropdownModule,
        InputNumberModule,
        InputTextModule,
        TableModule,
        TabViewModule,
        PageFrameComponent,
        ScoringNavComponent,
    ],
    templateUrl: './budget-selection-dashboard.component.html',
    styleUrls: ['../accounting-budget/accounting-budget.component.scss', './loan-special-workflows.component.scss'],
})
export class BudgetSelectionDashboardComponent implements OnInit {
    loading = false;
    busy = false;
    error = '';
    notice = '';

    activeTab = 0;
    fiscalYears: any[] = [];
    loanTypes: any[] = [];
    selectedFiscalYearId: string | null = null;

    centralRows: any[] = [];
    unitOrganId: number | null = null;
    unitOrganTitle = '';
    unitDashboard: any = null;

    applications: any[] = [];

    runForm = {
        organId: null as number | null,
        organTitle: '',
        fiscalYearId: null as string | null,
        loanTypeId: null as string | null,
        skipPolicy: 'SKIP_ALLOWED' as 'SKIP_ALLOWED' | 'SKIP_REQUIRES_APPROVAL' | 'SKIP_NOT_ALLOWED',
        fixedLoanAmount: null as number | null,
    };

    skipPolicyOptions: Array<{ label: string; value: string }> = [];
    selectionStatusOptions: Array<{ label: string; value: string }> = [];
    currencyUnit = '';
    unitKpiCards: Array<{ key: string; label: string; value: string; suffix?: string; highlight?: boolean }> = [];

    private rebuildUnitKpiCards(): void {
        const ud = this.unitDashboard;
        if (!ud) {
            this.unitKpiCards = [];
            return;
        }
        this.unitKpiCards = [
            { key: 'personnel', label: 'پرسنل فعال', value: ud.personnelCount !== null ? this.formatNumber(ud.personnelCount) : '-' },
            { key: 'received', label: 'بودجه دریافتی', value: this.formatNumber(ud.budget?.receivedBudget), suffix: this.currencyUnit },
            { key: 'reserved', label: 'رزروشده', value: this.formatNumber(ud.budget?.reservedBudget), suffix: this.currencyUnit },
            { key: 'available', label: 'مانده قابل انتخاب', value: this.formatNumber(ud.budget?.availableSelectionBudget), suffix: this.currencyUnit, highlight: true },
        ];
    }

    trackByKpiCard(_index: number, item: { key: string }): string {
        return item.key;
    }

    candidatesDraft: CandidateDraft[] = [];
    lastRunResult: any = null;

    candidatesDialogVisible = false;
    selectedCycle: any = null;
    cycleCandidates: any[] = [];

    private readonly numFmt = new Intl.NumberFormat('fa-IR');

    get activeNavKey(): string {
        return this.activeTab === 1 ? 'budget-unit' : this.activeTab === 2 ? 'budget-run' : 'budget-central';
    }

    private readonly tabMap: Record<string, number> = { central: 0, unit: 1, run: 2 };

    constructor(
        private readonly client: LoanSpecialWorkflowsClient,
        private readonly route: ActivatedRoute,
    ) {}

    ngOnInit(): void {
        this.route.paramMap.subscribe((pm) => {
            const tab = pm.get('tab') ?? '';
            if (tab in this.tabMap) {
                this.activeTab = this.tabMap[tab];
                if (this.activeTab === 1 && this.unitOrganId && !this.unitDashboard) {
                    this.loadUnitDashboard();
                }
            }
        });
        this.loadOptions();
        this.loadCentralDashboard();
        this.loadApplications();
    }

    formatNumber(n: unknown): string {
        return this.numFmt.format(Number(n ?? 0));
    }

    formatDate(iso?: string | null): string {
        return iso ? jalaliDateOnly(iso) : '-';
    }

    private explain(err: any): string {
        return (
            err?.error?.message ||
            apiErrorMessages(err).map((x) => x.message).join(' ') ||
            'خطا در ارتباط با سرور'
        );
    }

    loadOptions(): void {
        this.client.options().subscribe({
            next: (opt: any) => {
                this.fiscalYears = opt.fiscalYears ?? [];
                this.loanTypes = opt.loanTypes ?? [];
                this.skipPolicyOptions = opt.skipPolicies ?? [];
                this.selectionStatusOptions = opt.selectionStatuses ?? [];
                this.currencyUnit = opt.currencyUnit ?? '';
                this.rebuildUnitKpiCards();
                if (!this.runForm.skipPolicy && this.skipPolicyOptions.length) {
                    this.runForm.skipPolicy = this.skipPolicyOptions[0].value as any;
                }
            },
            error: (e) => (this.error = this.explain(e)),
        });
    }

    loadCentralDashboard(): void {
        this.loading = true;
        this.error = '';
        this.client.getCentralSelectionDashboard(this.selectedFiscalYearId || undefined).subscribe({
            next: (rows) => {
                this.centralRows = rows ?? [];
                this.loading = false;
                if (!this.unitOrganId && this.centralRows.length) {
                    const first = this.centralRows[0];
                    this.unitOrganId = Number(first.organId);
                    this.unitOrganTitle = first.organTitle || `واحد ${first.organId}`;
                    this.runForm.organId = this.unitOrganId;
                    this.runForm.organTitle = this.unitOrganTitle;
                }
            },
            error: (e) => {
                this.error = this.explain(e);
                this.loading = false;
            },
        });
    }

    loadApplications(): void {
        this.client.listUnitApplications().subscribe({
            next: (rows) => (this.applications = rows ?? []),
            error: () => {},
        });
    }

    openUnitDashboard(row: any): void {
        this.unitOrganId = Number(row.organId);
        this.unitOrganTitle = row.organTitle || `واحد ${row.organId}`;
        this.runForm.organId = this.unitOrganId;
        this.runForm.organTitle = this.unitOrganTitle;
        this.activeTab = 1;
        this.loadUnitDashboard();
    }

    loadUnitDashboard(): void {
        const organId = Number(this.unitOrganId);
        if (!Number.isInteger(organId) || organId <= 0) {
            this.error = 'شناسه واحد سازمانی معتبر را وارد کنید.';
            return;
        }
        this.loading = true;
        this.error = '';
        this.client.getUnitSelectionDashboard(organId, this.selectedFiscalYearId || undefined).subscribe({
            next: (res) => {
                this.unitDashboard = res;
                this.rebuildUnitKpiCards();
                this.loading = false;
            },
            error: (e) => {
                this.error = this.explain(e);
                this.loading = false;
            },
        });
    }

    prepareCandidatesFromUnit(): void {
        const organId = Number(this.runForm.organId);
        const matching = this.applications.filter((a) => !organId || Number(a.beneficiaryOrganId) === organId);
        this.candidatesDraft = matching.map((a, idx) => ({
            applicationId: String(a.id),
            beneficiaryUserId: String(a.beneficiaryEmployeeRef),
            beneficiaryName: String(a.beneficiaryName || a.beneficiaryEmployeeRef),
            originalScore: Number(a.score ?? 100 - idx),
            originalRank: idx + 1,
            applicantRequestedAmount: Number(a.applicantRequestedAmount ?? a.requestedAmount ?? 0),
            effectiveAmount: Number(a.currentEffectiveAmount ?? a.adminAdjustedAmount ?? a.requestedAmount ?? 0),
            eligible: a.validationStatus !== 'INELIGIBLE',
        }));
        if (!this.candidatesDraft.length) {
            this.notice = 'درخواستی برای این واحد یافت نشد. می‌توانید ردیف کاندیدا را دستی اضافه کنید.';
        } else {
            this.notice = `${this.formatNumber(this.candidatesDraft.length)} کاندیدا از درخواست‌های ثبت‌شده بارگذاری شد.`;
        }
    }

    addManualCandidate(): void {
        this.candidatesDraft.push({
            applicationId: '',
            beneficiaryUserId: '',
            beneficiaryName: '',
            originalScore: 0,
            originalRank: this.candidatesDraft.length + 1,
            applicantRequestedAmount: 0,
            effectiveAmount: 0,
            eligible: true,
        });
    }

    removeCandidate(index: number): void {
        this.candidatesDraft.splice(index, 1);
    }

    runCycle(): void {
        const organId = Number(this.runForm.organId);
        if (!Number.isInteger(organId) || organId <= 0) {
            this.error = 'شناسه واحد سازمانی معتبر الزامی است.';
            return;
        }
        const validCandidates = this.candidatesDraft.filter((c) => c.applicationId.trim() && c.beneficiaryUserId.trim() && c.effectiveAmount > 0);
        if (!validCandidates.length) {
            this.error = 'حداقل یک کاندیدا با شناسه درخواست، شماره پرسنلی و مبلغ مؤثر مثبت لازم است.';
            return;
        }
        this.busy = true;
        this.error = '';
        this.notice = '';
        this.lastRunResult = null;
        this.client
            .runSelectionCycle({
                organId,
                organTitle: this.runForm.organTitle || undefined,
                fiscalYearId: this.runForm.fiscalYearId || this.selectedFiscalYearId || null,
                loanTypeId: this.runForm.loanTypeId || null,
                skipPolicy: this.runForm.skipPolicy,
                fixedLoanAmount: this.runForm.fixedLoanAmount || null,
                candidates: validCandidates,
            })
            .subscribe({
                next: (res) => {
                    this.busy = false;
                    this.lastRunResult = res;
                    this.notice = `چرخه انتخاب با موفقیت اجرا شد (${this.formatNumber(res.selectedCount)} انتخاب‌شده).`;
                    this.unitOrganId = organId;
                    this.loadCentralDashboard();
                    this.loadUnitDashboard();
                },
                error: (e) => {
                    this.busy = false;
                    this.error = this.explain(e);
                },
            });
    }

    openCycleCandidates(cycle: any): void {
        this.selectedCycle = cycle;
        this.cycleCandidates = [];
        this.candidatesDialogVisible = true;
        this.client.getSelectionCandidates(cycle.id).subscribe({
            next: (rows) => (this.cycleCandidates = rows ?? []),
            error: (e) => (this.error = this.explain(e)),
        });
    }

    releaseReservation(candidate: any): void {
        if (!candidate?.reservationId) return;
        this.busy = true;
        this.error = '';
        this.client.releaseReservation(candidate.reservationId).subscribe({
            next: () => {
                this.busy = false;
                this.notice = 'رزرو بودجه با موفقیت آزاد شد.';
                if (this.selectedCycle) this.openCycleCandidates(this.selectedCycle);
                this.loadCentralDashboard();
                if (this.unitOrganId) this.loadUnitDashboard();
            },
            error: (e) => {
                this.busy = false;
                this.error = this.explain(e);
            },
        });
    }

    decideSkip(candidate: any, approve: boolean): void {
        if (!candidate?.id) return;
        this.busy = true;
        this.error = '';
        this.client.decideSkipApproval(candidate.id, { approve }).subscribe({
            next: () => {
                this.busy = false;
                this.notice = approve
                    ? 'عبور تأیید و مبلغ کامل تسهیلات برای کاندیدا رزرو شد.'
                    : 'عبور رد شد و وضعیت کاندیدا به‌روزرسانی گردید.';
                if (this.selectedCycle) this.openCycleCandidates(this.selectedCycle);
                this.loadCentralDashboard();
                if (this.unitOrganId) this.loadUnitDashboard();
            },
            error: (e) => {
                this.busy = false;
                this.error = this.explain(e);
            },
        });
    }

    selectionStatusLabel(s: string): string {
        return this.selectionStatusOptions.find((x) => x.value === s)?.label ?? s;
    }

    skipPolicyLabel(p: string): string {
        return this.skipPolicyOptions.find((x) => x.value === p)?.label ?? p;
    }
}

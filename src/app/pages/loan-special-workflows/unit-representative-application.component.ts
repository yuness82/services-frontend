import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { TableModule } from 'primeng/table';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { jalaliDateOnly } from '../../foundation/ui/persian-presentation';
import { LoanSpecialWorkflowsClient } from './loan-special-workflows.client';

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
        InputTextareaModule,
        TableModule,
        PageFrameComponent,
    ],
    templateUrl: './unit-representative-application.component.html',
    styleUrls: ['../accounting-budget/accounting-budget.component.scss', './loan-special-workflows.component.scss'],
})
export class UnitRepresentativeApplicationComponent implements OnInit {
    loading = false;
    busy = false;
    error = '';
    notice = '';
    search = '';

    loanTypes: any[] = [];
    fundingSources: any[] = [];
    applications: any[] = [];
    beneficiaryHistory: any[] = [];
    validationResult: any = null;

    form = {
        beneficiaryEmployeeRef: '',
        beneficiaryName: '',
        beneficiaryOrganId: null as number | null,
        beneficiaryOrganTitle: '',
        loanTypeId: '',
        loanTypeTitle: '',
        requestedAmount: 0,
        fundingSourceId: '' as string | null,
        reason: '',
        attachmentRef: '',
    };

    auditDialogVisible = false;
    auditItems: any[] = [];
    legalLimits: { minAmount: number | null; maxAmount: number | null; source: string } | null = null;
    adjustDialogVisible = false;
    adjustTarget: any = null;
    adjustForm = { newAmount: 0, reason: '' };
    amountAuditItems: any[] = [];
    private readonly numFmt = new Intl.NumberFormat('fa-IR');

    constructor(private readonly client: LoanSpecialWorkflowsClient) {}

    ngOnInit(): void {
        this.loadOptions();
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
            next: (opt) => {
                this.loanTypes = opt.loanTypes ?? [];
                this.fundingSources = opt.fundingSources ?? [];
            },
            error: (e) => (this.error = this.explain(e)),
        });
    }

    loadApplications(): void {
        this.loading = true;
        this.client.listUnitApplications(this.search.trim() || undefined).subscribe({
            next: (rows) => {
                this.applications = rows ?? [];
                this.loading = false;
            },
            error: (e) => {
                this.error = this.explain(e);
                this.loading = false;
            },
        });
    }

    lookupBeneficiary(): void {
        const ref = this.form.beneficiaryEmployeeRef.trim();
        if (!ref) return;
        this.error = '';
        this.client.getOAuthPersonnel(ref).subscribe({
            next: (u) => {
                this.form.beneficiaryName = u.userName || this.form.beneficiaryName;
                this.form.beneficiaryOrganId = u.organId ?? this.form.beneficiaryOrganId;
                this.form.beneficiaryOrganTitle = u.organTitle || this.form.beneficiaryOrganTitle;
                this.client.beneficiarySummary(ref, u.organId).subscribe({
                    next: (res) => (this.beneficiaryHistory = res?.history ?? []),
                    error: (e) => (this.error = this.explain(e)),
                });
            },
            error: (e) => (this.error = this.explain(e)),
        });
    }

    onLoanTypeChange(): void {
        const lt = this.loanTypes.find((t) => String(t.id) === String(this.form.loanTypeId));
        this.form.loanTypeTitle = lt?.title ?? '';
        this.legalLimits = null;
        if (this.form.loanTypeId) {
            this.client.getLegalLimits(String(this.form.loanTypeId)).subscribe({
                next: (lim) => (this.legalLimits = lim),
                error: () => (this.legalLimits = null),
            });
        }
    }

    get requestedAmountOutOfLimits(): boolean {
        const amt = Number(this.form.requestedAmount || 0);
        if (!this.legalLimits || amt <= 0) return false;
        if (this.legalLimits.maxAmount !== null && amt > this.legalLimits.maxAmount) return true;
        if (this.legalLimits.minAmount !== null && amt < this.legalLimits.minAmount) return true;
        return false;
    }

    openAdjustDialog(row: any): void {
        this.adjustTarget = row;
        this.adjustForm = {
            newAmount: Number(row.currentEffectiveAmount ?? row.adminAdjustedAmount ?? row.requestedAmount ?? 0),
            reason: '',
        };
        this.amountAuditItems = [];
        this.adjustDialogVisible = true;
        this.client.getAmountAudit(row.id).subscribe({
            next: (rows) => (this.amountAuditItems = rows ?? []),
            error: () => {},
        });
    }

    submitAdjustment(): void {
        if (!this.adjustTarget || this.adjustForm.newAmount <= 0 || !this.adjustForm.reason.trim()) return;
        this.busy = true;
        this.error = '';
        this.client.adjustAmount(this.adjustTarget.id, this.adjustForm).subscribe({
            next: () => {
                this.busy = false;
                this.adjustDialogVisible = false;
                this.notice = 'مبلغ مؤثر درخواست با موفقیت تعدیل و در تاریخچه ممیزی ثبت شد.';
                this.loadApplications();
            },
            error: (e) => {
                this.busy = false;
                this.error = this.explain(e);
            },
        });
    }

    validateForm(): void {
        if (!this.form.beneficiaryEmployeeRef.trim() || !this.form.loanTypeId || this.form.requestedAmount <= 0) {
            this.error = 'شناسه پرسنلی ذی‌نفع، نوع وام و مبلغ مثبت الزامی است.';
            return;
        }
        this.error = '';
        this.busy = true;
        this.client
            .previewValidation({
                workflowType: 'UNIT_ADMIN',
                beneficiaryEmployeeRef: this.form.beneficiaryEmployeeRef.trim(),
                beneficiaryOrganId: this.form.beneficiaryOrganId,
                loanTypeId: String(this.form.loanTypeId),
                requestedAmount: this.form.requestedAmount,
                fundingSourceId: this.form.fundingSourceId || null,
            })
            .subscribe({
                next: (res) => {
                    this.validationResult = res;
                    this.busy = false;
                },
                error: (e) => {
                    this.error = this.explain(e);
                    this.busy = false;
                },
            });
    }

    submit(): void {
        this.error = '';
        this.notice = '';
        this.busy = true;
        this.client
            .createUnitApplication({
                ...this.form,
                fundingSourceId: this.form.fundingSourceId || null,
                attachments: this.form.attachmentRef.trim() ? [this.form.attachmentRef.trim()] : [],
                idempotencyKey: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : undefined,
            })
            .subscribe({
                next: (res) => {
                    this.busy = false;
                    this.validationResult = res.validation;
                    this.notice = 'درخواست تسهیلات پرسنل با موفقیت در مسیر عادی و امتیازبندی ثبت شد.';
                    this.loadApplications();
                },
                error: (e) => {
                    this.busy = false;
                    this.validationResult = e?.error?.validation ?? this.validationResult;
                    this.error = this.explain(e);
                },
            });
    }

    openAudit(row: any): void {
        this.auditItems = [];
        this.auditDialogVisible = true;
        this.client.getAudit(row.id).subscribe({
            next: (rows) => (this.auditItems = rows ?? []),
            error: (e) => (this.error = this.explain(e)),
        });
    }

    statusLabel(s: string): string {
        const map: Record<string, string> = {
            ELIGIBLE: 'واجد شرایط',
            REQUIRES_AUTHORIZED_EXCEPTION: 'نیازمند استثنای مجاز',
            INELIGIBLE: 'فاقد شرایط',
            PENDING_REVIEW: 'در انتظار بررسی',
            submitted: 'ثبت‌شده',
            pending_review: 'در انتظار بررسی',
            approved: 'تأییدشده',
            rejected: 'ردشده',
        };
        return map[s] || s;
    }
}

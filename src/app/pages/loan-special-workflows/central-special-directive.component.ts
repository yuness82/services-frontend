import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { TableModule } from 'primeng/table';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { JalaliDateInputComponent } from '../../foundation/ui/jalali-date-input.component';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { jalaliDateOnly } from '../../foundation/ui/persian-presentation';
import { LoanSpecialWorkflowsClient } from './loan-special-workflows.client';

@Component({
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        DialogModule,
        DropdownModule,
        InputNumberModule,
        InputTextModule,
        InputTextareaModule,
        TableModule,
        PageFrameComponent,
        JalaliDateInputComponent,
    ],
    templateUrl: './central-special-directive.component.html',
    styleUrls: ['../accounting-budget/accounting-budget.component.scss', './loan-special-workflows.component.scss'],
})
export class CentralSpecialDirectiveComponent implements OnInit {
    loading = false;
    busy = false;
    error = '';
    notice = '';
    search = '';

    loanTypes: any[] = [];
    fundingSources: any[] = [];
    directives: any[] = [];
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
        directiveNumber: '',
        directiveDate: new Date().toISOString().slice(0, 10),
        issuingAuthority: '',
        issuingOfficial: '',
        reason: '',
        attachmentRef: '',
    };

    exceptionDialogVisible = false;
    exceptionTarget: any = null;
    exceptionRule: any = null;
    exceptionJustification = '';

    auditDialogVisible = false;
    auditItems: any[] = [];
    private readonly numFmt = new Intl.NumberFormat('fa-IR');

    constructor(private readonly client: LoanSpecialWorkflowsClient) {}

    ngOnInit(): void {
        this.loadOptions();
        this.loadDirectives();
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

    loadDirectives(): void {
        this.loading = true;
        this.client.listSpecialDirectives(this.search.trim() || undefined).subscribe({
            next: (rows) => {
                this.directives = rows ?? [];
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
        this.client.beneficiarySummary(ref).subscribe({
            next: (res) => (this.beneficiaryHistory = res?.history ?? []),
            error: (e) => (this.error = this.explain(e)),
        });
    }

    onLoanTypeChange(): void {
        const lt = this.loanTypes.find((t) => String(t.id) === String(this.form.loanTypeId));
        this.form.loanTypeTitle = lt?.title ?? '';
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
                workflowType: 'CENTRAL_DIRECTIVE',
                beneficiaryEmployeeRef: this.form.beneficiaryEmployeeRef.trim(),
                beneficiaryOrganId: this.form.beneficiaryOrganId,
                loanTypeId: String(this.form.loanTypeId),
                requestedAmount: this.form.requestedAmount,
                fundingSourceId: this.form.fundingSourceId || null,
                directiveNumber: this.form.directiveNumber.trim() || null,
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
            .createSpecialDirective({
                ...this.form,
                fundingSourceId: this.form.fundingSourceId || null,
                attachments: this.form.attachmentRef.trim() ? [this.form.attachmentRef.trim()] : [],
                idempotencyKey: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : undefined,
            })
            .subscribe({
                next: (res) => {
                    this.busy = false;
                    this.validationResult = res.validation;
                    this.notice = 'دستور ویژه با مسیر SPECIAL_DIRECTIVE ثبت و جهت بررسی/تأیید نهایی ارسال شد.';
                    this.loadDirectives();
                },
                error: (e) => {
                    this.busy = false;
                    this.validationResult = e?.error?.validation ?? this.validationResult;
                    this.error = this.explain(e);
                },
            });
    }

    review(row: any, approve: boolean): void {
        this.error = '';
        this.busy = true;
        this.client.reviewSpecialDirective(row.id, { approve, comment: approve ? 'تأیید نهایی دستور ویژه' : 'رد دستور ویژه' }).subscribe({
            next: () => {
                this.busy = false;
                this.notice = approve ? 'دستور ویژه تأیید شد.' : 'دستور ویژه رد شد.';
                this.loadDirectives();
            },
            error: (e) => {
                this.busy = false;
                this.error = this.explain(e);
            },
        });
    }

    openExceptionDialog(row: any, rule: any): void {
        this.exceptionTarget = row;
        this.exceptionRule = rule;
        this.exceptionJustification = '';
        this.exceptionDialogVisible = true;
    }

    submitException(): void {
        if (!this.exceptionTarget || !this.exceptionRule || !this.exceptionJustification.trim()) return;
        this.busy = true;
        this.client
            .approveException(this.exceptionTarget.id, {
                ruleId: this.exceptionRule.ruleId,
                justification: this.exceptionJustification.trim(),
            })
            .subscribe({
                next: () => {
                    this.busy = false;
                    this.exceptionDialogVisible = false;
                    this.notice = 'استثنای مجاز با توجیه قانونی ثبت و ممیزی شد.';
                    this.loadDirectives();
                },
                error: (e) => {
                    this.busy = false;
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
            REQUIRES_AUTHORIZED_EXCEPTION: 'اخطار (نیازمند تأیید استثنا)',
            INELIGIBLE: 'فاقد شرایط',
            PENDING_REVIEW: 'در انتظار بررسی',
            submitted: 'ثبت‌شده',
            pending_review: 'در انتظار تأیید',
            approved: 'تأییدشده',
            rejected: 'ردشده',
        };
        return map[s] || s;
    }
}

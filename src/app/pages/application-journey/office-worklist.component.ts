import { DynamicTableModule } from '../../components/table/dynamic-table.module';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import {
    PERSONNEL_PRESENTATION,
    friendlyLoanTitle,
    personnelRegionLabel,
} from '../../foundation/ui/personnel-presentation';
import { EvidenceClient } from '../application-evidence/evidence.client';
import { latestDocument } from '../application-evidence/evidence-presentation';
import { JourneyView } from './journey.client';
interface OfficeContext {
    name: string;
    region: string;
    regionRef: string;
    unit: string;
    hr: 'loading' | 'available' | 'unavailable';
    evidence: 'loading' | 'available' | 'unavailable';
    documentActions: number | null;
    documentReview: number | null;
    inquiryJobs: number | null;
    inquiryPending: number | null;
    configurationBlocked: boolean;
}
/** Display of authorized server pages. Never an authorization or eligibility grant. */
@Component({
    selector: 'loan-office-worklist',
    standalone: true,
    imports: [DynamicTableModule, CommonModule, FormsModule, RouterModule],
    templateUrl: './office-worklist.component.html',
    styleUrls: ['../../foundation/ui/application-workspace.scss', '../../foundation/ui/admin-workspace.scss'],
})
export class OfficeWorklistComponent implements OnChanges, OnDestroy {
    @Input() items: JourneyView[] = [];
    @Input() loanTypeTitles: Record<string, string> = {};
    @Input() loading = false;
    @Input() blocked = false;
    @Input() offset = 0;
    @Input() hasMore = false;
    @Output() openCase = new EventEmitter<string>();
    @Output() pageChange = new EventEmitter<number>();
    search = '';
    typeFilter = '';
    stateFilter = '';
    regionFilter = '';
    actionFilter = '';
    sortBy = 'received';
    context: Record<string, OfficeContext> = {};
    friendlyTitle = friendlyLoanTitle;
    private personnel = inject(PERSONNEL_PRESENTATION, { optional: true });
    private evidence = inject(EvidenceClient);
    private reads = new Subscription();
    private previous: JourneyView[] | null = null;
    private sequence = 0;
    ngOnChanges() {
        if (this.previous === this.items) return;
        this.previous = this.items;
        this.reads.unsubscribe();
        this.reads = new Subscription();
        const sequence = ++this.sequence;
        this.context = {};
        // Bounded reads: the existing API returns at most20 records per page.
        for (const item of this.items.slice(0, 20)) {
            const row: OfficeContext = {
                name: '',
                region: '',
                regionRef: '',
                unit: '',
                hr: this.personnel ? 'loading' : 'unavailable',
                evidence: 'loading',
                documentActions: null,
                documentReview: null,
                inquiryJobs: null,
                inquiryPending: null,
                configurationBlocked: false,
            };
            this.context[item.id] = row;
            if (this.personnel)
                this.reads.add(
                    this.personnel.application(item.id).subscribe({
                        next: (p) => {
                            if (sequence !== this.sequence) return;
                            row.name = p.beneficiary?.fullName || p.employee.fullName;
                            row.region = p.employee.regionTitle || personnelRegionLabel(p.employee.regionRef);
                            row.regionRef = p.employee.regionRef;
                            row.unit = p.employee.unitTitle;
                            row.hr = 'available';
                        },
                        error: () => {
                            if (sequence === this.sequence) row.hr = 'unavailable';
                        },
                    }),
                );
            this.reads.add(
                this.evidence.list(item.id, 'administrator').subscribe({
                    next: (r) => {
                        if (sequence !== this.sequence) return;
                        if (!Array.isArray(r.documents) || !Array.isArray(r.inquiries)) {
                            row.evidence = 'unavailable';
                            return;
                        }
                        row.configurationBlocked = !!r.blockers?.length;
                        const required = r.documents.filter((d: any) => d.target.required);
                        row.documentActions = required.filter(
                            (d: any) => !latestDocument(d) || latestDocument(d).state === 'REJECTED',
                        ).length;
                        row.documentReview = required.filter(
                            (d: any) =>
                                !!latestDocument(d) && !['ACCEPTED', 'REJECTED'].includes(latestDocument(d).state),
                        ).length;
                        row.inquiryJobs = r.inquiries.length;
                        row.inquiryPending = r.inquiries.filter(
                            (j: any) =>
                                [
                                    'QUEUED',
                                    'DISPATCHING',
                                    'PENDING',
                                    'UNKNOWN',
                                    'RECONCILIATION_REQUIRED',
                                    'FAILED',
                                    'NOT_CONNECTED',
                                    'RECEIVED_UNVERIFIED',
                                ].includes(j.state) ||
                                !j.result?.verified ||
                                ['EXPIRED', 'RECHECK_AT_USE'].includes(j.evidenceFreshness),
                        ).length;
                        row.evidence = 'available';
                    },
                    error: () => {
                        if (sequence === this.sequence) row.evidence = 'unavailable';
                    },
                }),
            );
        }
    }
    stateLabel(state: string) {
        return (
            (
                {
                    DRAFT: 'پیش‌نویس',
                    INVITED: 'دعوت‌نامه؛ منتظر متقاضی',
                    ACCEPTED: 'در حال تکمیل',
                    APPLICANT_REJECTED: 'دعوت‌نامه رد شده توسط متقاضی',
                    CORRECTION_REQUIRED: 'نیازمند اصلاح',
                    PRE_SUBMISSION_REVIEW: 'در حال بازبینی پیش از ارسال',
                    TECHNICALLY_CONFIRMED: 'تکمیل فنی؛ ارسال رسمی نشده',
                } as Record<string, string>
            )[state] || 'وضعیت ثبت‌شده؛ نیازمند بررسی'
        );
    }
    action(item: JourneyView) {
        if (item.state === 'INVITED') return { key: 'applicant', label: 'اعلام نظر متقاضی' };
        if (item.state === 'CORRECTION_REQUIRED') return { key: 'applicant', label: 'اصلاح توسط متقاضی' };
        const blockers: string[] = item.readiness?.transitionBlockers ?? [];
        if (blockers.includes('GUARANTOR_ACCEPTANCE_INCOMPLETE')) return { key: 'guarantor', label: 'پاسخ مستقل ضامن' };
        if (blockers.includes('MANAGER_REVIEW_INCOMPLETE_OR_STALE'))
            return { key: 'manager', label: 'بررسی مدیر مجاز' };
        const row = this.context[item.id];
        if (row?.documentActions) return { key: 'applicant', label: 'تکمیل یا اصلاح مدارک توسط متقاضی' };
        if (row?.documentReview) return { key: 'office', label: 'بررسی مدارک توسط کارشناس' };
        if (row?.inquiryPending) return { key: 'office', label: 'پیگیری پاسخ و اعتبار استعلام' };
        return { key: 'office', label: 'بازبینی سایر پیش‌نیازها؛ کامل‌بودن تأیید نشده' };
    }
    get types() {
        return [...new Set(this.items.map((i) => i.loanTypeRef))];
    }
    get states() {
        return [...new Set(this.items.map((i) => i.state))];
    }
    get regions() {
        return Object.values(this.context)
            .filter((r) => r.hr === 'available')
            .filter((r, index, all) => all.findIndex((x) => x.regionRef === r.regionRef) === index);
    }
    get visibleItems() {
        const items = this.items.filter((i) => {
            const row = this.context[i.id];
            return (
                (!this.typeFilter || i.loanTypeRef === this.typeFilter) &&
                (!this.stateFilter || i.state === this.stateFilter) &&
                (!this.regionFilter || row?.regionRef === this.regionFilter) &&
                (!this.actionFilter || this.action(i).key === this.actionFilter) &&
                `${row?.name ?? ''} ${row?.unit ?? ''} ${this.friendlyTitle(this.loanTypeTitles[i.loanTypeRef])}`.includes(
                    this.search,
                )
            );
        });
        if (this.sortBy === 'received') return items;
        return [...items].sort((a, b) =>
            (this.sortBy === 'name'
                ? (this.context[a.id]?.name ?? '')
                : this.friendlyTitle(this.loanTypeTitles[a.loanTypeRef])
            ).localeCompare(
                this.sortBy === 'name'
                    ? (this.context[b.id]?.name ?? '')
                    : this.friendlyTitle(this.loanTypeTitles[b.loanTypeRef]),
                'fa',
            ),
        );
    }
    clearFilters() {
        this.search = '';
        this.typeFilter = '';
        this.stateFilter = '';
        this.regionFilter = '';
        this.actionFilter = '';
    }
    ngOnDestroy() {
        this.sequence++;
        this.reads.unsubscribe();
    }
}

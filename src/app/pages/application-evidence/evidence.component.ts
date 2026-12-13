import { PersianTimestampPipe } from '../../foundation/ui/persian-presentation';
import { EditBoundaryDirective, allowEditLeave } from '../../foundation/ui/unsaved-changes';
import { ApplicationSectionNavComponent } from '../../foundation/ui/application-section-nav.component';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, Optional, ViewChild, inject } from '@angular/core';
import {
    PERSONNEL_PRESENTATION,
    ApplicationPeople,
    friendlyLoanTitle,
} from '../../foundation/ui/personnel-presentation';
import { EmployeeProfileComponent } from '../../foundation/ui/employee-profile.component';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { JourneyClient, JourneyView } from '../application-journey/journey.client';
import { EvidenceClient, EvidenceView, EvidenceCommand } from './evidence.client';
import { documentName, latestDocument, documentStatus, inquiryStatus, inquiryName } from './evidence-presentation';
@Component({
    standalone: true,
    imports: [
        ReferenceUiModule,
        CommonModule,
        FormsModule,
        HttpClientModule,
        RouterModule,
        PageFrameComponent,
        EditBoundaryDirective,
        ApplicationSectionNavComponent,
        PersianTimestampPipe,
        EmployeeProfileComponent,
    ],
    styleUrls: ['../../foundation/ui/application-workspace.scss', './evidence.component.scss'],
    templateUrl: './evidence.component.html',
})
export class EvidenceComponent implements OnInit, OnDestroy {
    readonly viewChoices = [{value:'applicant',label:'مدارک خودم'},{value:'guarantor',label:'مدارک ضمانت خودم'},
        {value:'administrator',label:'بررسی کارشناس مجاز'}];
    syntheticContext = false;
    peopleLoading = false;
    peopleError = '';
    inquiryError = '';
    search = '';
    showOptional = false;
    offset = 0;
    hasMore = false;
    caseNames: Record<string, string> = {};
    latest = latestDocument;
    documentStatus = documentStatus;
    inquiryTitle = inquiryName;
    get supportView() {
        return this.diagnosticsAllowed || this.view === 'administrator';
    }
    get viewSelectionAvailable() {
        return !this.personnel || this.diagnosticsAllowed;
    }
    documentTitle(entry: any) {
        return documentName(entry.target.typeRef, this.documentTypeTitles);
    }
    sizeLabel(bytes: number) {
        return Number.isSafeInteger(bytes)
            ? Math.ceil(bytes / 1024).toLocaleString('fa-IR') + ' کیلوبایت'
            : 'حجم نامشخص';
    }
    inquiryState(job: any) {
        return inquiryStatus(job, this.syntheticContext);
    }
    jobFor(target: any) {
        return [...(this.checklist?.inquiries ?? [])].reverse().find((j) => j.target.key === target.key) ?? null;
    }
    canRequest(target: any) {
        return !this.jobFor(target) && !this.inquiryChecklist?.blockers?.length;
    }
    get documentSummary() {
        const required = (this.checklist?.documents ?? []).filter((e: any) => e.target.required);
        const missing = required.filter((e: any) => !this.latest(e)).length;
        const received = required.length - missing;
        return required.length
            ? `${received.toLocaleString('fa-IR')} مدرک الزامی دریافت شده؛ ${missing.toLocaleString('fa-IR')} مدرک الزامی هنوز دریافت نشده است. دریافت فایل با پذیرش آن متفاوت است.`
            : 'الزام مدارک را از فهرست همین پرونده بررسی کنید؛ فهرست خالی به معنی تأیید نهایی نیست.';
    }
    get visibleDocuments(): any[] {
        return (this.checklist?.documents ?? []).filter(
            (e: any) => e.target.required || !!this.latest(e) || this.showOptional,
        );
    }
    get optionalDocuments(): number {
        return (this.checklist?.documents ?? []).filter((e: any) => !e.target.required && !this.latest(e)).length;
    }
    trackingText(item: JourneyView) {
        const blockers: string[] = item.readiness?.transitionBlockers ?? [];
        if (item.state === 'INVITED') return 'اعلام نظر درباره دعوت‌نامه با متقاضی است.';
        if (blockers.includes('GUARANTOR_ACCEPTANCE_INCOMPLETE'))
            return 'در انتظار تکمیل پاسخ ضامن؛ مدارک نیز قابل پیگیری است.';
        if (blockers.includes('MANAGER_REVIEW_INCOMPLETE_OR_STALE')) return 'بررسی مدیر نیازمند پیگیری است.';
        return item.state === 'TECHNICALLY_CONFIRMED'
            ? 'مراحل فنی ثبت شده؛ مدارک، شواهد و مجوز ارسال رسمی باید بررسی شوند.'
            : 'در حال تکمیل؛ مدارک و موارد باقی‌مانده را بررسی کنید.';
    }
    get filteredItems() {
        return this.items.filter((item) =>
            `${this.caseNames[item.id] ?? ''} ${this.friendlyTitle(this.loanTypeTitles[item.loanTypeRef])} ${this.trackingText(item)}`.includes(
                this.search,
            ),
        );
    }
    page(delta: number) {
        if (!allowEditLeave(this.edits, () => this.page(delta))) return;
        this.offset = Math.max(0, this.offset + delta);
        this.load();
    }
    eventTitle(action: string) {
        return (
            (
                {
                    'document-upload': 'بارگذاری مدرک',
                    'document-accept': 'پذیرش مدرک',
                    'document-reject': 'رد مدرک با دلیل',
                    'inquiry-request': 'ثبت درخواست استعلام',
                    'inquiry-dispatch': 'ارسال استعلام',
                    'inquiry-receive': 'دریافت پاسخ استعلام',
                    'inquiry-retry': 'پیگیری دوباره استعلام',
                    'inquiry-cancel': 'توقف پیگیری استعلام',
                } as Record<string, string>
            )[action] || 'رویداد بررسی ثبت شده'
        );
    }
    private personnel = inject(PERSONNEL_PRESENTATION, { optional: true });
    people: ApplicationPeople | null = null;
    diagnosticsAllowed = false;
    friendlyTitle = friendlyLoanTitle;
    evidenceLabel(value: string) {
        return (
            (
                {
                    MISSING: 'دریافت نشده',
                    RECEIVED: 'دریافت شده؛ نیازمند بررسی',
                    ACCEPTED: 'پذیرش ثبت‌شده توسط بررسی‌کننده',
                    REJECTED: 'رد شده با حفظ سابقه',
                    SUPERSEDED: 'نسخه قبلی؛ جایگزین شده',
                    QUEUED: 'در صف پایدار',
                    PENDING: 'در انتظار پاسخ',
                    DISPATCHING: 'در حال ارسال',
                    UNKNOWN: 'نتیجه نامشخص؛ نیازمند تطبیق',
                    FAILED: 'ناموفق',
                    COMPLETED: 'پاسخ دریافت شده؛ بررسی اعتبار مستقل است',
                    CANCELED: 'لغوشده با حفظ سابقه',
                    CANCELLED: 'لغوشده با حفظ سابقه',
                    VERIFIED: 'یکپارچگی تأیید شده',
                    NOT_CONNECTED: 'سرویس واقعی متصل نیست',
                    EXTERNAL_UNAVAILABLE: 'بررسی خارجی در دسترس نیست',
                    EXTERNAL_VERIFICATION_UNAVAILABLE: 'بررسی خارجی در دسترس نیست',
                    PENDING_BUSINESS_VERIFICATION: 'در انتظار بررسی کارشناس',
                } as Record<string, string>
            )[value] ?? 'نیازمند بررسی'
        );
    }
    @ViewChild(EditBoundaryDirective) edits?: EditBoundaryDirective;
    private openedContext = '';
    private contextSubscription?: import('rxjs').Subscription;
    private followContext() {
        const id = this.route?.snapshot?.queryParamMap.get('application');
        this.section = this.route?.snapshot?.queryParamMap.get('section') === 'inquiries' ? 'inquiries' : 'documents';
        if (!id || id === this.openedContext) return;
        if (!allowEditLeave(this.edits, () => this.followContext())) return;
        this.openedContext = id;
        this.loading = true;
        this.journeys.read(id, this.view).subscribe({
            next: (item) => {
                if (this.openedContext === id) this.open(item);
            },
            error: () => {
                if (this.openedContext !== id) return;
                this.selected = null;
                this.people = null;
                this.peopleLoading = false;
                this.checklist = null;
                this.inquiryChecklist = null;
                this.events = [];
                this.loading = false;
                this.error = 'پرونده در دامنه مجاز قابل دریافت نیست.';
            },
        });
    }
    section = 'documents';
    loanTypeTitles: Record<string, string> = {};
    documentTypeTitles: Record<string, string> = {};
    subjectLabel(kind: string) {
        return (
            (
                { applicant: 'متقاضی', guarantor: 'ضامن', beneficiary: 'ذی‌نفع', collateral: 'وثیقه' } as Record<
                    string,
                    string
                >
            )[kind] ?? kind
        );
    }
    view: EvidenceView = 'applicant';
    items: JourneyView[] = [];
    selected: JourneyView | null = null;
    checklist: any = null;
    inquiryChecklist: any = null;
    events: any[] = [];
    files: Record<string, File> = {};
    reasons: Record<string, string> = {};
    loading = false;
    error = '';
    message = '';
    pending: EvidenceCommand | null = null;
    recoveryKey = '';
    private pollTimer: ReturnType<typeof setTimeout> | null = null;
    private destroyed = false;
    constructor(
        private client: EvidenceClient,
        private journeys: JourneyClient,
        @Optional() private route: ActivatedRoute,
        @Optional() private router: Router,
    ) {}
    get busy() {
        return this.loading || !!this.pending;
    }
    ngOnInit() {
        this.contextSubscription = this.route?.queryParamMap?.subscribe(() => this.followContext());
        this.load();
    }
    setSection(section: string) {
        this.section = section;
        if (this.router)
            void this.router.navigate([], {
                relativeTo: this.route,
                queryParams: { application: this.selected?.id, section },
                queryParamsHandling: 'merge',
                replaceUrl: true,
            });
    }
    changeView(view: typeof this.view) {
        if (!allowEditLeave(this.edits, () => this.changeView(view))) return;
        this.view = view;
        this.switchView();
    }
    switchView() {
        this.openedContext = '';
        this.selected = null;
        this.checklist = null;
        this.inquiryChecklist = null;
        this.people = null;
        this.offset = 0;
        this.events = [];
        this.files = {};
        this.load();
    }
    load() {
        this.loading = true;
        this.error = '';
        const view = this.view,
            offset = this.offset;
        this.journeys.list(view, offset).subscribe({
            next: (r) => {
                if (this.destroyed || this.view !== view || this.offset !== offset) return;
                this.items = r.items;
                this.hasMore = r.hasMore;
                this.caseNames = {};
                if (view === 'administrator')
                    for (const item of r.items)
                        this.personnel?.application(item.id).subscribe({
                            next: (p) => {
                                if (!this.destroyed && this.view === view && this.items.some((i) => i.id === item.id))
                                    this.caseNames[item.id] = p.beneficiary?.fullName || p.employee.fullName;
                            },
                            error: () => {},
                        });
                this.followContext();
                this.loading = false;
            },
            error: () => {
                if (this.destroyed || this.view !== view || this.offset !== offset) return;
                this.items = [];
                this.caseNames = {};
                this.selected = null;
                this.people = null;
                this.checklist = null;
                this.inquiryChecklist = null;
                this.loading = false;
                this.error = 'هویت یا دامنه معتبر در دسترس نیست؛داده جایگزین نداریم.';
            },
        });
    }
    open(item: JourneyView) {
        if (!allowEditLeave(this.edits, () => this.open(item))) return;
        this.files = {};
        this.reasons = {};
        this.section = this.route?.snapshot?.queryParamMap.get('section') === 'inquiries' ? 'inquiries' : 'documents';
        this.openedContext = item.id;
        this.selected = item;
        this.checklist = null;
        this.inquiryChecklist = null;
        this.inquiryError = '';
        this.people = null;
        this.peopleLoading = !!this.personnel;
        this.peopleError = this.personnel
            ? ''
            : 'مشخصات پرسنلی از مرجع متصل دریافت نشده است؛ این وضعیت رد درخواست نیست.';
        this.personnel?.application(item.id).subscribe({
            next: (p) => {
                if (!this.destroyed && this.selected?.id === item.id) {
                    this.people = p;
                    this.peopleLoading = false;
                }
            },
            error: () => {
                if (!this.destroyed && this.selected?.id === item.id) {
                    this.people = null;
                    this.peopleLoading = false;
                    this.peopleError = 'اطلاعات منابع انسانی فعلاً در دسترس نیست؛ این وضعیت به معنی رد درخواست نیست.';
                }
            },
        });
        if (this.router)
            void this.router.navigate([], {
                relativeTo: this.route,
                queryParams: { application: item.id },
                queryParamsHandling: 'merge',
                replaceUrl: true,
            });
        this.events = [];
        this.refresh();
    }
    refresh() {
        if (!this.selected) return;
        const id = this.selected.id,
            view = this.view;
        this.loading = true;
        this.error = '';
        this.inquiryError = '';
        this.client.list(id, view).subscribe({
            next: (r) => {
                if (this.selected?.id !== id || this.view !== view || this.destroyed) return;
                this.checklist = r;
                this.loading = false;
                this.schedulePoll();
            },
            error: (e) => {
                if (this.selected?.id !== id || this.view !== view || this.destroyed) return;
                this.checklist = null;
                this.failure(e);
            },
        });
        this.client.inquiries(id, view).subscribe({
            next: (r) => {
                if (this.selected?.id === id && this.view === view && !this.destroyed) this.inquiryChecklist = r;
            },
            error: () => {
                if (this.selected?.id !== id || this.view !== view || this.destroyed) return;
                this.inquiryChecklist = null;
                this.inquiryError =
                    'وضعیت استعلام‌ها قابل دریافت نیست؛ لطفاً به‌روزرسانی کنید. نبود پاسخ به معنی تأیید یا رد درخواست نیست.';
            },
        });
    }
    private schedulePoll() {
        if (this.pollTimer) clearTimeout(this.pollTimer);
        if (this.checklist?.inquiries?.some((j) => ['QUEUED', 'PENDING', 'DISPATCHING'].includes(j.state)))
            this.pollTimer = setTimeout(() => {
                if (!this.selected || this.destroyed) return;
                const id = this.selected.id,
                    view = this.view;
                this.client.list(id, view).subscribe({
                    next: (r) => {
                        if (this.selected?.id === id && this.view === view && !this.destroyed) {
                            this.checklist = r;
                            this.schedulePoll();
                        }
                    },
                    error: () => {
                        this.error = 'وضعیت صف قابل دریافت نیست؛عملیات را تکرار نکنید و بازخوانی کنید.';
                    },
                });
            }, 2000);
    }
    ngOnDestroy() {
        this.contextSubscription?.unsubscribe();
        this.destroyed = true;
        if (this.pollTimer) clearTimeout(this.pollTimer);
    }
    requestInquiry(target: any) {
        if (this.busy || !this.selected) return;
        this.pending = {
            applicationId: this.selected.id,
            action: 'inquiries',
            view: this.view,
            key: crypto.randomUUID(),
            body: { expectedApplicationRevision: this.checklist.applicationRevision, targetKey: target.key },
        };
        this.retry();
    }
    operateInquiry(job: any, action: string) {
        if (this.busy || !this.selected) return;
        this.pending = {
            applicationId: this.selected.id,
            itemId: job.id,
            action,
            view: this.view,
            key: crypto.randomUUID(),
            body:
                action === 'dispatch'
                    ? {}
                    : {
                          expectedApplicationRevision: this.checklist.applicationRevision,
                          expectedRevision: job.revision,
                          reason: this.reasons[job.id] ?? '',
                      },
        };
        this.retry();
    }
    choose(key: string, event: Event) {
        const file = (event.target as HTMLInputElement).files?.[0];
        if (file) this.files[key] = file;
        else delete this.files[key];
    }
    upload(entry: any) {
        if (this.busy || !this.selected) return;
        const file = this.files[entry.target.key];
        if (!file) return;
        this.pending = {
            applicationId: this.selected.id,
            action: 'upload',
            view: this.view,
            key: crypto.randomUUID(),
            body: {
                expectedApplicationRevision: this.checklist.applicationRevision,
                expectedDocumentRevision: entry.document.revision ?? '0',
                targetKey: entry.target.key,
            },
            file,
        };
        this.retry();
    }
    review(entry: any, version: any, accept: boolean) {
        if (this.busy || !this.selected) return;
        this.pending = {
            applicationId: this.selected.id,
            itemId: entry.document.id,
            action: accept ? 'accept' : 'reject',
            view: this.view,
            key: crypto.randomUUID(),
            body: {
                expectedApplicationRevision: this.checklist.applicationRevision,
                expectedRevision: entry.document.revision,
                versionId: version.id,
                reason: this.reasons[version.id] ?? '',
            },
        };
        this.retry();
    }
    retry() {
        if (!this.pending || this.loading) return;
        this.loading = true;
        this.message = '';
        this.error = '';
        this.client.execute(this.pending).subscribe({
            next: () => {
                this.clearSavedInput();
                this.pending = null;
                this.loading = false;
                this.message = 'اطلاعات با حفظ سابقه ذخیره شد. ارسال رسمی انجام نشده است.';
                this.refresh();
            },
            error: (e) => this.failure(e),
        });
    }
    private clearSavedInput() {
        const command = this.pending;
        if (!command) return;
        if (['dispatch', 'retry', 'cancel'].includes(command.action) && command.itemId) {
            delete this.reasons[command.itemId];
            this.edits?.saved('inquiry:' + command.itemId);
        }
        if (command.action === 'upload') {
            const key = String(command.body['targetKey']);
            delete this.files[key];
            const input = document.getElementById('file-' + key);
            if (input instanceof HTMLInputElement) input.value = '';
            this.edits?.saved('file:' + key);
        }
        if (command.action === 'accept' || command.action === 'reject') {
            const version = String(command.body['versionId']);
            delete this.reasons[version];
            this.edits?.saved('review:' + version);
        }
    }
    failure(e: any) {
        this.loading = false;
        this.error =
            e.status === 409
                ? 'نسخه یا شواهد لازم تغییر کرده/ناموجود است؛بازخوانی و بررسی لازم است.'
                : e.status === 400
                  ? 'فایل،نوع محتوا یا ورودی معتبر نیست.'
                  : e.status === 403 || e.status === 404
                    ? 'اختیار این مدرک تأیید نشد.'
                    : 'ذخیره‌ساز/سرویس یا نتیجه نامشخص است؛همان عملیات را بازیابی کنید.';
        if (e.status >= 400 && e.status < 500) this.pending = null;
    }
    history(id: string) {
        if (this.selected)
            this.client
                .history(this.selected.id, id, this.view)
                .subscribe({ next: (r) => (this.events = r), error: (e) => this.failure(e) });
    }
    recover(key: string) {
        if (!this.selected) return;
        if (this.pending && key !== this.pending.key) {
            this.error = 'ابتدا همان عملیات جاری را بازیابی کنید؛ فایل و شناسه پیگیری حفظ شده‌اند.';
            return;
        }
        this.loading = true;
        this.client.recover(this.selected.id, key, this.view).subscribe({
            next: () => {
                if (this.pending?.key === key) {
                    this.clearSavedInput();
                    this.pending = null;
                }
                this.loading = false;
                this.message = 'نتیجه قبلی بازیابی شد؛نسخه تازه ایجاد نشد.';
                this.refresh();
            },
            error: (e) => this.failure(e),
        });
    }
    download(id: string, version: any) {
        if (this.selected)
            this.client.download(this.selected.id, id, version.id, this.view).subscribe({
                next: (blob) => {
                    const url = URL.createObjectURL(blob),
                        a = document.createElement('a');
                    a.href = url;
                    a.download = version.originalFilename;
                    a.click();
                    URL.revokeObjectURL(url);
                },
                error: (e) => this.failure(e),
            });
    }
}

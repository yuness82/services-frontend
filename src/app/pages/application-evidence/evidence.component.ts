import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { JourneyClient, JourneyView } from '../application-journey/journey.client';
import { EvidenceClient, EvidenceView, EvidenceCommand } from './evidence.client';
@Component({
    standalone: true,
    imports: [CommonModule, FormsModule, HttpClientModule, RouterModule, PageFrameComponent],
    template: ` <loan-page-frame
        title="مدارک و شواهد درخواست وام"
        description="نسخه‌های پایدار؛ذخیره فایل،اسکن و پذیرش کارشناس مستقل هستند"
        [loading]="loading"
        [error]="error"
        ><div dir="rtl">
            <a routerLink="/loan/applications/readiness">احراز شرایط و آمادگی</a>
            <p role="status">
                ارسال رسمی،شماره درخواست و تعهد مالی فعال نیست. اتصال واقعی ذخیره‌ساز،اسکن،IAM و استعلامات تأیید نشده
                است.
            </p>
            <label for="evidence-view">نمای درخواستی</label
            ><select id="evidence-view" [(ngModel)]="view" (ngModelChange)="switchView()" [disabled]="busy">
                <option value="applicant">مدارک خودم</option>
                <option value="guarantor">مدارک ضمانت خودم</option>
                <option value="administrator">بررسی کارشناس مجاز</option></select
            ><button (click)="load()" [disabled]="busy">بازخوانی درخواست‌ها</button>
            <p>انتخاب نما مجوز ایجاد نمی‌کند.</p>
            <p *ngIf="!loading && !items.length && !error">درخواستی در دامنه مجاز موجود نیست.</p>
            <ul>
                <li *ngFor="let item of items">
                    <button (click)="open(item)" [disabled]="busy">{{ loanTypeTitles[item.loanTypeRef] || item.loanTypeRef }} / <bdi>{{ item.id }}</bdi></button>
                </li>
            </ul>
            <section *ngIf="checklist">
                <p>
                    نسخه درخواست {{ checklist.applicationRevision }}؛سیاست {{ checklist.policyReference?.id }} /
                    {{ checklist.policyReference?.revision }}
                </p>
                <p *ngFor="let blocker of checklist.blockers" role="alert">{{ blocker }}</p>
                <p *ngIf="!checklist.documents.length">دامنه مدارک تأیید نشده یا مدرکی در نمای مجاز تعریف نشده است.</p>
                <article *ngFor="let entry of checklist.documents">
                    <h2>{{ entry.target.typeRef }} — {{ entry.target.required ? 'اجباری' : 'اختیاری' }}</h2>
                    <p>موضوع {{ entry.target.kind }} / {{ entry.target.subjectRef }}</p>
                    <p *ngIf="entry.document.state === 'MISSING'" role="alert">مدرک دریافت نشده است.</p>
                    <label [attr.for]="'file-' + entry.target.key">فایل جدید؛PDF/PNG/JPEG</label
                    ><input
                        [id]="'file-' + entry.target.key"
                        type="file"
                        accept="application/pdf,image/png,image/jpeg"
                        (change)="choose(entry.target.key, $event)"
                        [disabled]="busy"
                    /><button (click)="upload(entry)" [disabled]="busy || !files[entry.target.key]">
                        بارگذاری نسخه جدید
                    </button>
                    <p>حد فنی فعلی8MiB؛این کنترل،سیاست بانکی یا اسکن بدافزار نیست.</p>
                    <section *ngFor="let version of entry.document.versions">
                        <h3>{{ version.originalFilename }} — {{ version.state }}</h3>
                        <p>
                            نسخه فایل {{ version.fileVersion }}؛حجم {{ version.size }}؛زمان
                            {{ version.uploadedAt }}؛منشأ {{ version.evidenceSource }}
                        </p>
                        <p>
                            یکپارچگی {{ version.storageIntegrity }}؛اسکن {{ version.malwareScan.result }}؛بررسی
                            {{ version.businessVerification.status }}
                        </p>
                        <p *ngIf="version.businessVerification.reason">
                            دلیل {{ version.businessVerification.reason }}؛کارشناس
                            {{ version.businessVerification.reviewerActor }}؛زمان
                            {{ version.businessVerification.reviewedAt }}
                        </p>
                        <p *ngIf="version.supersedes || version.supersededBy">
                            نسخه قبلی و سابقه جایگزینی حفظ شده است.
                        </p>
                        <button (click)="download(entry.document.id, version)" [disabled]="busy">
                            دریافت نسخه مجاز
                        </button>
                        <section *ngIf="view === 'administrator' && version.state !== 'SUPERSEDED'">
                            <label [attr.for]="'reason-' + version.id">دلیل بررسی</label
                            ><input [id]="'reason-' + version.id" [(ngModel)]="reasons[version.id]" /><button
                                (click)="review(entry, version, true)"
                                [disabled]="busy || version.state === 'ACCEPTED' || version.state === 'REJECTED'"
                            >
                                پذیرش با اختیار تأییدشده</button
                            ><button
                                (click)="review(entry, version, false)"
                                [disabled]="
                                    busy ||
                                    !reasons[version.id] ||
                                    version.state === 'REJECTED' ||
                                    version.state === 'ACCEPTED'
                                "
                            >
                                رد مستند
                            </button>
                        </section>
                    </section>
                    <button *ngIf="entry.document.id" (click)="history(entry.document.id)" [disabled]="busy">
                        تاریخچه نسخه و حسابرسی
                    </button>
                </article>
            </section>
            <section *ngIf="inquiryChecklist && checklist">
                <h2>استعلام‌های مجاز سیاست</h2>
                <p>اتصال {{ inquiryChecklist.connection }}؛ثبت صف به معنی پاسخ یا صلاحیت نیست.</p>
                <p *ngFor="let b of inquiryChecklist.blockers">{{ b }}</p>
                <article *ngFor="let target of inquiryChecklist.targets">
                    <p>{{ target.typeRef }}؛{{ target.kind }} / {{ target.subjectRef }}</p>
                    <button (click)="requestInquiry(target)" [disabled]="busy">ثبت درخواست استعلام</button>
                </article>
                <article *ngFor="let job of checklist.inquiries">
                    <h3>{{ job.target.typeRef }} — {{ job.state }}</h3>
                    <p *ngIf="job.evidenceFreshness==='EXPIRED'" role="alert">اعتبار شاهد استعلام منقضی شده؛ارزیابی تازه لازم است.</p>
                    <p>
                        نسخه {{ job.revision }}؛درخواست {{ job.requestedAt }}؛مبنای درخواست
                        {{ job.request.applicationRevision }}
                    </p>
                    <p *ngIf="job.result">
                        دریافت {{ job.result.receivedAt }}؛تأیید {{ job.result.verified ? 'شده' : 'نشده' }}؛منشأ
                        {{ job.result.proof?.sourceRef }}؛اعتبار تا {{ job.result.proof?.validUntil || 'تعیین نشده' }}
                    </p>
                    <p *ngIf="job.result?.proof && !job.result.proof.decision">
                        پاسخ دریافت شده ولی تفسیر مصوب موجود نیست.
                    </p>
                    <button (click)="history(job.id)" [disabled]="busy">تاریخچه استعلام</button>
                    <section *ngIf="view === 'administrator'">
                        <label [attr.for]="'inquiry-reason-' + job.id">دلیل اقدام عملیاتی</label
                        ><input [id]="'inquiry-reason-' + job.id" [(ngModel)]="reasons[job.id]" /><button
                            (click)="operateInquiry(job, 'dispatch')"
                            [disabled]="busy || job.state !== 'QUEUED'"
                        >
                            ارسال کار صف مجاز</button
                        ><button (click)="operateInquiry(job, 'retry')" [disabled]="busy || !reasons[job.id]">
                            تطبیق و تکرار امن</button
                        ><button (click)="operateInquiry(job, 'cancel')" [disabled]="busy || !reasons[job.id]">
                            لغو محلی با حفظ سابقه
                        </button>
                    </section>
                </article>
                <button (click)="refresh()" [disabled]="busy">بازخوانی وضعیت شواهد</button>
            </section>
            <h2 *ngIf="events.length">تاریخچه شاهد مجاز</h2>
            <ul>
                <li *ngFor="let e of events">{{ e.action }} — {{ e.recordedAt }}</li>
            </ul>
            <p *ngIf="pending" role="alert">
                نتیجه نامشخص؛{{ pending.key }}<button (click)="retry()" [disabled]="loading">تکرار همان عملیات</button
                ><button (click)="recover(pending.key)" [disabled]="loading">بازیابی همان عملیات</button>
            </p>
            <label for="evidence-recovery">شناسه عملیات قبلی</label
            ><input id="evidence-recovery" [(ngModel)]="recoveryKey" /><button
                (click)="recover(recoveryKey)"
                [disabled]="busy || !selected || !recoveryKey"
            >
                بازیابی جلسه قبل
            </button>
            <p role="status">{{ message }}</p>
        </div></loan-page-frame
    >`,
})
export class EvidenceComponent implements OnInit, OnDestroy {
    loanTypeTitles: Record<string, string> = {};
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
    ) {}
    get busy() {
        return this.loading || !!this.pending;
    }
    ngOnInit() {
        this.load();
    }
    switchView() {
        this.selected = null;
        this.checklist = null;
        this.events = [];
        this.files = {};
        this.load();
    }
    load() {
        this.loading = true;
        this.error = '';
        this.journeys.list(this.view, 0).subscribe({
            next: (r) => {
                this.items = r.items;
                this.loading = false;
            },
            error: () => {
                this.items = [];
                this.loading = false;
                this.error = 'هویت یا دامنه معتبر در دسترس نیست؛داده جایگزین نداریم.';
            },
        });
    }
    open(item: JourneyView) {
        this.selected = item;
        this.events = [];
        this.refresh();
    }
    refresh() {
        if (!this.selected) return;
        const id = this.selected.id,
            view = this.view;
        this.loading = true;
        this.client.list(id, view).subscribe({
            next: (r) => {
                if (this.selected?.id !== id || this.view !== view || this.destroyed) return;
                this.checklist = r;
                this.loading = false;
                this.schedulePoll();
            },
            error: (e) => {
                this.checklist = null;
                this.failure(e);
            },
        });
        this.client.inquiries(id, view).subscribe({
            next: (r) => {
                if (this.selected?.id === id && this.view === view && !this.destroyed) this.inquiryChecklist = r;
            },
            error: () => {
                this.inquiryChecklist = null;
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
        this.error = '';
        this.client.execute(this.pending).subscribe({
            next: () => {
                this.pending = null;
                this.loading = false;
                this.message = 'نسخه/تصمیم و حسابرسی ثبت شد؛ارسال رسمی انجام نشد.';
                this.refresh();
            },
            error: (e) => this.failure(e),
        });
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
        this.loading = true;
        this.client.recover(this.selected.id, key, this.view).subscribe({
            next: () => {
                if (this.pending?.key === key) this.pending = null;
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

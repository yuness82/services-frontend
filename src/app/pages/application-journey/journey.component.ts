import { ExactAmountPipe } from '../../foundation/ui/persian-presentation';
import { WorkflowProgressComponent } from '../../foundation/ui/workflow-progress.component';
import { CommonModule } from '@angular/common';
import { Component, OnInit, Optional } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { ApplicationDraftClient, DraftListItem } from '../application-drafts/application-draft.component';
import { JourneyAudience, JourneyClient, JourneyCommand, JourneyView } from './journey.client';
@Component({
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        HttpClientModule,
        RouterModule,
        ButtonModule,
        PageFrameComponent,
        WorkflowProgressComponent,
        ExactAmountPipe,
    ],
    template: ` <loan-page-frame
        title="درخواست‌های وام و اقدام‌های من"
        description="گردش پایدار پیش از ارسال؛ثبت رسمی و پرداخت فعال نیست."
        [loading]="loading"
        [error]="error"
        ><div dir="rtl">
            <p role="status">
                هویت و دامنه باید سمت سرور تأیید شوند. پیش‌نویس و تأیید فنی،درخواست رسمی یا تعهد مالی نیستند.
                IAM/HR،سیاست معتبر،مدارک و قواعد مالی هنوز موانع عملیاتی دارند.
            </p>
            <a routerLink="/loan/applications/readiness">احراز شرایط و آمادگی درخواست</a>
            <label
                >نمای درخواستی
                <select [(ngModel)]="view" (ngModelChange)="switchView()" [disabled]="busy">
                    <option value="applicant">درخواست‌های من</option>
                    <option value="guarantor">درخواست‌های ضمانت من</option>
                    <option value="manager">کارتابل مدیر</option>
                    <option value="administrator">پایش اداری مجاز</option>
                </select></label
            >
            <p>انتخاب نما هیچ مجوزی ایجاد نمی‌کند.</p>
            <button (click)="load()" [disabled]="busy">بازخوانی فهرست</button>
            <p *ngIf="!loading && !items.length && !error">درخواستی در دامنه مجاز یافت نشد.</p>
            <table *ngIf="items.length">
                <caption>
                    کارتابل درخواست‌ها در دامنه مجاز
                </caption>
                <thead>
                    <tr>
                        <th scope="col">مرجع نوع وام</th>
                        <th scope="col">وضعیت</th>
                        <th scope="col">نسخه</th>
                        <th scope="col">اقدام</th>
                    </tr>
                </thead>
                <tbody>
                    <tr *ngFor="let w of items">
                        <td data-label="نوع وام">
                            {{loanTypeTitles[w.loanTypeRef] || w.loanTypeRef}}
                        </td>
                        <td data-label="وضعیت">
                            <span class="status-pill">{{ stateLabel(w.state) }}</span>
                        </td>
                        <td data-label="نسخه">
                            <bdi>{{ w.revision }}</bdi>
                        </td>
                        <td><button (click)="open(w.id)" [disabled]="busy">بازکردن و ادامه</button></td>
                    </tr>
                </tbody>
            </table>
            <button (click)="page(-20)" [disabled]="busy || offset === 0">قبلی</button
            ><button (click)="page(20)" [disabled]="busy || !hasMore">بعدی</button>
            <section *ngIf="view === 'applicant' || view === 'administrator'">
                <a routerLink="/loan/applications/new-draft">ایجاد پیش‌نویس و انتخاب نوع وام</a
                ><button (click)="loadDrafts()" [disabled]="busy">پیش‌نویس‌های قابل ادامه</button
                ><label
                    >پیش‌نویس
                    <select [(ngModel)]="draftId">
                        <option value="">انتخاب کنید</option>
                        <option *ngFor="let d of drafts" [value]="d.id">
                            {{ d.loanTypeRef }} / {{ d.id }} / {{ d.revision }}
                        </option>
                    </select></label
                ><button (click)="start()" [disabled]="busy || !draftId">شروع گردش این پیش‌نویس</button
                ><a *ngIf="draftId" [routerLink]="['/loan/applications/drafts', draftId]">ویرایش و بایگانی پیش‌نویس</a>
            </section>
            <section *ngIf="selected">
                <loan-workflow-progress [application]="selected"></loan-workflow-progress>
                <nav aria-label="بخش‌های پرونده">
                    <a href="#journey-terms" (click)="jump($event, 'journey-terms')">شرایط و تصمیم‌ها</a><a href="#journey-notices" (click)="jump($event, 'journey-notices')">اعلان‌ها</a
                    ><a href="#journey-history" (click)="jump($event, 'journey-history')">تاریخچه</a
                    ><a routerLink="/loan/applications/evidence">مدارک و استعلام‌ها</a
                    ><a routerLink="/loan/applications/readiness">احراز شرایط</a>
                </nav>
                <h2>مشخصات پرونده و نسخه ثبت‌شده</h2>
                <p>
                    {{ stateLabel(selected.state) }}؛نسخه {{ selected.revision }}؛نسخه اطلاعات مؤثر
                    {{ selected.materialRevision }}
                </p>
                <p>شماره رسمی: صادر نشده؛تعهد مالی: ایجاد نشده</p>
                <p *ngIf="selected.draftSourceChanged || selected.sourceArchived" role="alert">
                    منبع پیش‌نویس تغییر کرده یا بایگانی شده است.
                </p>
                <button (click)="open(selected.id)" [disabled]="busy">بازخوانی درخواست</button>
                <dl *ngIf="selected.subject" class="identity-grid" aria-label="هویت‌های مستقل پرونده">
 <div><dt>کارمند</dt><dd><bdi>{{selected.subject.employeeRef}}</bdi></dd></div>
 <div><dt>متقاضی</dt><dd><bdi>{{selected.subject.applicantRef}}</bdi></dd></div>
 <div><dt>ذی‌نفع مستقل</dt><dd><bdi>{{selected.subject.beneficiaryRef}}</bdi></dd></div>
 <div><dt>منطقه</dt><dd><bdi>{{selected.subject.regionRef}}</bdi></dd></div>
</dl>
                <p>
                    مرجع سیاست {{ selected.policyReference?.id }} / {{ selected.policyReference?.revision }}؛بدون انتخاب
                    حدسی تاریخ اثر
                </p>
                <section *ngIf="view === 'applicant' || view === 'administrator'">
                    <details>
                        <summary>مراجع سیاست و دعوت‌نامه؛ تنظیمات پیشرفته پرونده</summary>
                        <label>شناسه نسخه سیاست <input [(ngModel)]="policyId" /></label
                        ><label>بازبینی سیاست <input [(ngModel)]="policyRevision" /></label
                        ><button
                            (click)="run('bind-policy', { reference: { id: policyId, revision: policyRevision } })"
                            [disabled]="busy"
                        >
                            ثبت مرجع صریح سیاست</button
                        ><label>بازبینی فعلی پیش‌نویس <input [(ngModel)]="draftRevision" /></label
                        ><button
                            (click)="run('refresh-draft', { expectedDraftRevision: draftRevision })"
                            [disabled]="busy"
                        >
                            تطبیق مجدد پیش‌نویس</button
                        ><label>مرجع دعوت‌نامه <input [(ngModel)]="invitationReference" /></label
                        ><button
                            (click)="run('bind-invitation', { invitationReference: invitationReference })"
                            [disabled]="busy"
                        >
                            دریافت دعوت‌نامه معتبر
                        </button>
                        <p *ngIf="selected.invitation">
                            پیشنهاد مرجع: {{ selected.invitation.offer.value | exactAmount }}
                            {{ selected.invitation.offer.unit }}؛قابل استفاده فقط با شواهد معتبر
                        </p>
                    </details>
                </section>
                <section *ngIf="view === 'applicant'">
                    <button (click)="run('applicant-decision', { decision: 'ACCEPTED' })" [disabled]="busy">
                        پذیرش صریح متقاضی</button
                    ><button (click)="run('applicant-decision', { decision: 'REJECTED' })" [disabled]="busy">
                        رد دعوت / درخواست
                    </button>
                    <h3 id="journey-terms">شرایط درخواستی و تصمیم متقاضی</h3>
                    <label
                        >مبلغ درخواستی دقیق
                        <input id="journey-amount" dir="ltr" [(ngModel)]="amount" inputmode="decimal" /></label
                    ><label>واحد صریح <input [(ngModel)]="unit" /></label
                    ><label>مدت درخواستی (ماه) <input type="number" [(ngModel)]="months" /></label
                    ><button (click)="saveTerms()" [disabled]="busy">ذخیره شرایط درخواستی</button
                    ><button
                        (click)="run('reduce-amount', { amount: { value: amount, unit: unit } })"
                        [disabled]="busy || !amount || !unit"
                    >
                        درخواست کاهش نسبت به پیشنهاد
                    </button>
                    <p>
                        بدون پیشنهاد معتبر،مقایسه مبلغ و پیشرفت رسمی مسدود است. حدود مدت فقط از سیاست معتبر کنترل
                        می‌شوند.
                    </p>
                    <h3>ضامنین و تصمیم‌های مستقل</h3>
                    <label>مرجع پیشنهادی ضامن <input [(ngModel)]="candidateReference" /></label
                    ><button
                        (click)="run('propose-guarantor', { candidateReference: candidateReference })"
                        [disabled]="busy || !candidateReference"
                    >
                        پیشنهاد ضامن
                    </button>
                    <ul>
                        <li *ngFor="let g of selected.guarantors">
                            {{ g.personRef }} — {{ g.state }} / تصمیم برای اطلاعات {{ g.decisionMaterialRevision }}
                            <button
                                *ngIf="g.state === 'REJECTED'"
                                (click)="
                                    run('replace-guarantor', {
                                        relationshipId: g.id,
                                        candidateReference: candidateReference,
                                    })
                                "
                                [disabled]="busy || !candidateReference"
                            >
                                جایگزین‌کردن ضامن ردکننده
                            </button>
                        </li>
                    </ul>
                    <button (click)="run('prepare', {})" [disabled]="busy">بازبینی نهایی پیش از ارسال</button
                    ><button
                        (click)="run('confirm', {})"
                        [disabled]="busy || selected.state !== 'PRE_SUBMISSION_REVIEW'"
                    >
                        تأیید فنی متقاضی؛بدون ارسال رسمی
                    </button>
                </section>
                <section *ngIf="view === 'guarantor'">
                    <h3>درخواست‌های ضمانت خودم</h3>
                    <article *ngFor="let g of selected.guaranteeRequests">
                        <p>{{ g.id }}؛{{ g.state }}؛نسخه تصمیم {{ g.decisionMaterialRevision }}</p>
                        <button (click)="guarantor(g.id, 'ACCEPTED')" [disabled]="busy || g.state === 'REPLACED'">
                            پذیرش ضمانت خودم</button
                        ><button (click)="guarantor(g.id, 'REJECTED')" [disabled]="busy || g.state === 'REPLACED'">
                            رد ضمانت خودم
                        </button>
                    </article>
                </section>
                <section *ngIf="view === 'manager'">
                    <h3>نظر مسئول مستقیم تأییدشده</h3>
                    <p>مدیر از رابطه واقعی IAM/HR تعیین می‌شود،نه انتخاب متقاضی.</p>
                    <label>دلیل رد / اصلاح <textarea [(ngModel)]="reason"></textarea></label
                    ><button (click)="manager('APPROVED')" [disabled]="busy">تأیید مرحله مدیر</button
                    ><button (click)="manager('REJECTED')" [disabled]="busy || !reason">رد با دلیل</button
                    ><button (click)="run('request-correction', { reason: reason })" [disabled]="busy || !reason">
                        بازگشت برای اصلاح مجاز
                    </button>
                    <p *ngIf="selected.managerDecision">
                        نظر قبلی {{ selected.managerDecision.value }} برای نسخه
                        {{ selected.managerDecision.materialRevision }}؛{{ selected.managerDecision.reason }}
                    </p>
                </section>
                <section *ngIf="selected.readiness">
                    <h3>پیش‌نیازها و موانع</h3>
                    <p>آمادگی فنی {{ selected.readiness.technicalReady ? 'کامل' : 'ناقص' }}؛ارسال رسمی BLOCKED</p>
                    <ul>
                        <li *ngFor="let b of selected.readiness.transitionBlockers">{{ b }}</li>
                        <li *ngFor="let b of selected.readiness.officialSubmissionBlockers">{{ b }}</li>
                    </ul>
                </section>
                <h3 id="journey-notices">اعلان‌های داخلی خودم</h3>
                <article *ngFor="let n of notices">
                    <p>{{ n.kind }}؛ایجاد {{ n.createdAt }}</p>
                    <button (click)="run('notification-received', { notificationId: n.id })" [disabled]="busy">
                        ثبت دریافت در پنل خودم</button
                    ><button (click)="run('notification-view', { notificationId: n.id })" [disabled]="busy">
                        ثبت مشاهده خودم</button
                    ><button (click)="run('notification-ack', { notificationId: n.id })" [disabled]="busy">
                        تأیید دریافت خودم
                    </button>
                    <ul>
                        <li *ngFor="let e of n.history">{{ e.kind }} — {{ e.recordedAt }}</li>
                    </ul>
                    <p>مهلت قانونی تعیین نشده؛ایجاد اعلان مبدأ مهلت نیست و View-as-User تأیید دریافت نمی‌سازد.</p>
                </article>
                <h3 id="journey-history">تاریخچه تصمیم‌های قابل دسترسی</h3>
                <article *ngFor="let e of events">
                    <p>{{ e.action }}؛{{ e.recordedAt }}؛{{ e.actorRef || 'هویت خارج از نمای مجاز' }}</p>
                    <details *ngIf="e.payload">
                        <summary>جزئیات فنی تصمیم</summary>
                        <pre dir="ltr">{{ e.payload | json }}</pre>
                    </details>
                </article>
            </section>
            <p *ngIf="pending && loading" role="status">در حال ثبت تصمیم؛ لطفاً منتظر پاسخ بمانید.</p>
            <p *ngIf="pending && !loading" role="alert">
                نتیجه نامشخص؛عملیات تازه نفرستید. {{ pending.key }}
                <button (click)="retry()" [disabled]="loading">تکرار همان عملیات</button>
            </p>
            <label>شناسه عملیات برای بازیابی <input [(ngModel)]="recoveryKey" /></label
            ><button (click)="recover()" [disabled]="loading || !recoveryKey">بازیابی نتیجه</button>
            <p role="status">{{ message }}</p>
        </div></loan-page-frame
    >`,
})
export class JourneyComponent implements OnInit {
    loanTypeTitles:Record<string,string>={};
    view: JourneyAudience = 'applicant';
    items: JourneyView[] = [];
    selected: JourneyView | null = null;
    events: any[] = [];
    notices: any[] = [];
    drafts: DraftListItem[] = [];
    draftId = '';
    offset = 0;
    hasMore = false;
    loading = false;
    error = '';
    message = '';
    pending: JourneyCommand | null = null;
    policyId = '';
    policyRevision = '';
    draftRevision = '';
    invitationReference = '';
    amount = '';
    unit = '';
    months: number | null = null;
    candidateReference = '';
    reason = '';
    recoveryKey = '';
    get busy() {
        return this.loading || !!this.pending;
    }
    constructor(
        private client: JourneyClient,
        private draftClient: ApplicationDraftClient,
        @Optional() private route: ActivatedRoute,
    ) {}
    ngOnInit() {
        const audience = this.route?.snapshot?.data['audience'];
        if (audience === 'guarantor' || audience === 'manager') this.view = audience;
        this.load();
        const id = this.route?.snapshot?.queryParamMap.get('application');
        if (id && /^[a-f0-9-]{36}$/i.test(id)) this.open(id);
    }
    stateLabel(s: string) {
        return (
            (
                {
                    DRAFT: 'پیش‌نویس',
                    INVITED: 'دعوت‌نامه موجود',
                    ACCEPTED: 'پذیرش متقاضی؛در حال تکمیل',
                    APPLICANT_REJECTED: 'رد متقاضی',
                    CORRECTION_REQUIRED: 'اصلاح لازم',
                    PRE_SUBMISSION_REVIEW: 'بازبینی نهایی پیش از ارسال',
                    TECHNICALLY_CONFIRMED: 'تأیید فنی؛ارسال رسمی انجام نشده',
                } as Record<string, string>
            )[s] ?? s
        );
    }
    jump(event:Event,id:string){event.preventDefault();document.getElementById(id)?.scrollIntoView({block:'start'});}
    switchView() {
        this.selected = null;
        this.events = [];
        this.notices = [];
        this.offset = 0;
        this.load();
    }
    load() {
        this.loading = true;
        this.error = '';
        this.client.list(this.view, this.offset).subscribe({
            next: (r) => {
                this.items = r.items;
                this.hasMore = r.hasMore;
                this.loading = false;
            },
            error: () => {
                this.items = [];
                this.loading = false;
                this.error = 'دسترسی یا اتصال معتبر IAM/HR در دسترس نیست؛داده جایگزین نمایش داده نمی‌شود.';
            },
        });
    }
    page(delta: number) {
        this.offset = Math.max(0, this.offset + delta);
        this.load();
    }
    loadDrafts() {
        this.draftClient.list({ offset: '0', limit: '100', state: 'active' }).subscribe({
            next: (r) => (this.drafts = r.items),
            error: () => {
                this.drafts = [];
                this.error = 'پیش‌نویس‌های دارای مالکیت تأییدشده قابل دریافت نیستند.';
            },
        });
    }
    start() {
        const d = this.drafts.find((d) => d.id === this.draftId);
        if (d) this.command('create', null, { draftId: d.id, expectedDraftRevision: d.revision });
    }
    open(id: string) {
        this.loading = true;
        this.client.read(id, this.view).subscribe({
            next: (r) => {
                this.selected = r;
                this.loading = false;
                this.details();
            },
            error: () => {
                this.selected = null;
                this.events = [];
                this.notices = [];
                this.loading = false;
                this.error = 'درخواست در دامنه مجاز قابل دریافت نیست.';
            },
        });
    }
    details() {
        if (!this.selected) return;
        const id = this.selected.id;
        this.client.history(id, this.view).subscribe({
            next: (r) => (this.events = r),
            error: () => {
                this.events = [];
                this.error = 'تاریخچه قابل دریافت نیست.';
            },
        });
        this.client.notifications(id, this.view).subscribe({
            next: (r) => (this.notices = r),
            error: () => {
                this.notices = [];
                this.error = 'اعلان‌ها قابل دریافت نیستند.';
            },
        });
    }
    run(action: string, payload: Record<string, unknown>) {
        if (this.selected)
            this.command(action, this.selected.id, { expectedRevision: this.selected.revision, ...payload });
    }
    saveTerms() {
        const terms: Record<string, unknown> = {};
        if (this.amount || this.unit) terms['amount'] = { value: this.amount, unit: this.unit };
        if (this.months !== null) terms['months'] = this.months;
        this.run('save-terms', { terms });
    }
    guarantor(id: string, decision: string) {
        this.run('guarantor-decision', {
            relationshipId: id,
            decision,
            expectedMaterialRevision: this.selected!.materialRevision,
        });
    }
    manager(decision: string) {
        this.run('manager-decision', {
            decision,
            reason: this.reason,
            expectedMaterialRevision: this.selected!.materialRevision,
        });
    }
    command(action: string, id: string | null, body: Record<string, unknown>) {
        if (this.busy) return;
        this.pending = {
            view: this.view,
            action,
            id,
            key: crypto.randomUUID(),
            body: JSON.parse(JSON.stringify(body)),
        };
        this.retry();
    }
    retry() {
        if (!this.pending || this.loading) return;
        this.loading = true;
        this.error = '';
        this.client.execute(this.pending).subscribe({
            next: (r) => {
                this.selected = r;
                this.pending = null;
                this.loading = false;
                this.message = 'تصمیم ثبت شد؛شماره رسمی،تعهد و پرداخت ایجاد نشده است.';
                this.details();
                this.load();
            },
            error: (e) => {
                this.loading = false;
                this.error =
                    e.status === 409
                        ? 'نسخه،منبع یا پیش‌نیاز تصمیم تغییر کرده است؛بازخوانی کنید.'
                        : e.status === 403
                          ? 'هویت یا اختیار این تصمیم تأیید نشده است.'
                          : e.error?.code
                            ? 'ورودی نامعتبر: ' + e.error.code
                            : 'نتیجه نامشخص یا سرویس در دسترس نیست؛همان عملیات را بازیابی کنید.';
                if (e.status >= 400 && e.status < 500) this.pending = null;
            },
        });
    }
    recover() {
        this.loading = true;
        this.client.recover(this.recoveryKey, this.view).subscribe({
            next: (r) => {
                this.selected = r;
                this.loading = false;
                if (this.pending?.key === this.recoveryKey) this.pending = null;
                this.details();
            },
            error: () => {
                this.loading = false;
                this.error = 'نتیجه قابل بازیابی نیست؛عدم ثبت اثبات نمی‌شود.';
            },
        });
    }
}

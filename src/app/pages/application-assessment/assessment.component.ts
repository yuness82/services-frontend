import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { JourneyClient, JourneyView } from '../application-journey/journey.client';
import { AssessmentClient, AssessmentAudience, AssessmentCommand, AssessmentView } from './assessment.client';
@Component({
    standalone: true,
    imports: [CommonModule, FormsModule, HttpClientModule, RouterModule, PageFrameComponent],
    template: ` <loan-page-frame
        title="احراز شرایط و آمادگی درخواست وام"
        description="ارزیابی مستند؛بدون ارسال رسمی یا تعهد مالی"
        [loading]="loading"
        [error]="error"
        ><div dir="rtl">
            <a routerLink="/loan/applications">ادامه مراحل درخواست</a>
            <a routerLink="/loan/applications/collateral">ملک و آمادگی رهن</a> | <a routerLink="/loan/applications/evidence">مدارک و استعلام‌های درخواست</a>
            <p role="status">نتایج آزمایشی،تأیید بانکی نیستند. ارسال رسمی و شماره درخواست در این صفحه فعال نیست.</p>
            <label for="assessment-view">نمای درخواستی</label
            ><select id="assessment-view" [(ngModel)]="view" (ngModelChange)="switchView()" [disabled]="busy">
                <option value="applicant">درخواست‌های خودم</option>
                <option value="administrator">کارتابل کارشناس مجاز</option>
            </select>
            <p>انتخاب نما مجوز ایجاد نمی‌کند؛دامنه سمت سرور کنترل می‌شود.</p>
            <button (click)="load()" [disabled]="busy">بازخوانی کارتابل</button>
            <p *ngIf="!loading && !items.length && !error">درخواستی در دامنه مجاز نیست.</p>
            <ul>
                <li *ngFor="let item of items">
                    <label *ngIf="view === 'administrator'"
                        ><input
                            type="checkbox"
                            [checked]="chosen.has(item.id)"
                            (change)="toggle(item.id)"
                            [disabled]="busy"
                        />انتخاب برای ارزیابی مستقل</label
                    ><button (click)="open(item)" [disabled]="busy">
                        {{ loanTypeTitles[item.loanTypeRef] || item.loanTypeRef }} — <bdi>{{ item.id }}</bdi> / {{ item.revision }}
                    </button>
                </li>
            </ul>
            <button (click)="page(-20)" [disabled]="busy || offset === 0">قبلی</button
            ><button (click)="page(20)" [disabled]="busy || !hasMore">بعدی</button>
            <section *ngIf="view === 'administrator'">
                <p>هر مورد تراکنش و نتیجه مستقل دارد؛این عملیات بررسی رسمی گروهی نیست و قانون یکسان فرض نمی‌کند.</p>
                <button (click)="batch()" [disabled]="busy || !chosen.size">ارزیابی موارد منتخب</button>
                <article *ngFor="let item of batchResults">
                    <p>{{ item.id }} — {{ item.status }} {{ item.message }}</p>
                    <button *ngIf="item.result" (click)="showBatch(item.result)" [disabled]="busy">
                        نمایش نتیجه این مورد
                    </button>
                </article>
            </section>
            <section *ngIf="selected">
                <h2>پیش‌نیازهای درخواست</h2>
                <p>
                    متقاضی {{ selected.subject?.applicantRef }}؛کارمند {{ selected.subject?.employeeRef }}؛ذی‌نفع
                    {{ selected.subject?.beneficiaryRef }}؛منطقه {{ selected.subject?.regionRef }}
                </p>
                <p>بازبینی فعلی {{ selected.revision }}</p>
                <button (click)="assess()" [disabled]="busy">ارزیابی شرایط و آمادگی</button>
                <h3>سوابق ارزیابی</h3>
                <p *ngIf="!history.length">ارزیابی ثبت‌شده‌ای نیست.</p>
                <ul>
                    <li *ngFor="let h of history">
                        <button (click)="read(h.id)" [disabled]="busy">
                            {{ h.assessedAt }} — نسخه {{ h.applicationRevision }}
                        </button>
                    </li>
                </ul>
            </section>
            <section *ngIf="result">
                <h2>نتیجه مستند</h2>
                <p>
                    درخواست {{ result.applicationId }}؛نسخه {{ result.applicationRevision }}؛زمان
                    {{ result.assessedAt }}
                </p>
                <p *ngIf="result.requiresFreshAssessment || result.freshness?.state === 'STALE'" role="alert">
                    این نتیجه بازیابی‌شده یا کهنه است؛برای ادامه ارزیابی تازه لازم است.
                </p>
                <p *ngFor="let reason of result.freshness?.reasons">{{ reason }}</p>
                <p>
                    گردش فنی: {{ (result.currentReadiness || result.readiness).technicalWorkflow }}؛شرایط کسب‌وکار:
                    {{ (result.currentReadiness || result.readiness).businessChecks }}؛آمادگی بررسی:
                    {{ (result.currentReadiness || result.readiness).furtherReview }}
                </p>
                <p role="status">ارسال رسمی: غیرمجاز؛شماره رسمی صادر نشده؛تعهد مالی ایجاد نشده</p>
                <table>
                    <caption>
                        کنترل‌های صلاحیت و شواهد
                    </caption>
                    <thead>
                        <tr>
                            <th>کنترل / نیازمندی</th>
                            <th>نتیجه</th>
                            <th>دلیل و مانع</th>
                            <th>منشأ و زمان</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr *ngFor="let check of result.checks">
                            <td>{{ check.id }} / {{ check.requirement }} {{ check.parameter }}</td>
                            <td>
                                {{ label(check.result) }}؛{{
                                    check.blocksProgression ? 'مانع پیشرفت' : 'بدون منع این کنترل'
                                }}
                            </td>
                            <td>
                                {{ check.reason }}
                                <ul>
                                    <li *ngFor="let dep of check.missingDependencies">{{ dep }}</li>
                                </ul>
                            </td>
                            <td>{{ check.evidenceSource || 'شاهد موجود نیست' }} / {{ check.evidenceTimestamp }}</td>
                        </tr>
                    </tbody>
                </table>
                <h3>مدارک و منشأ شواهد</h3>
                <p>مرجع موجود با سند تأییدشده متفاوت است؛بارگذاری یا اسکن واقعی در نبود قرارداد فایل ادعا نمی‌شود.</p>
                <ul>
                    <li *ngFor="let e of result.evidenceProvenance">
                        {{ e.kind }}؛{{ e.sourceRef || 'ناموجود' }}؛نسخه {{ e.revision }}؛
                        {{ syntheticContext ? 'شاهد مصنوعی دمو؛ فاقد اعتبار رسمی' : (e.verified ? 'تأیید شده' : 'تأیید نشده') }}؛زمان {{ e.observedAt }}
                    </li>
                </ul>
                <h3>موانع فعال‌سازی</h3>
                <ul>
                    <li *ngFor="let b of result.readiness.activationBlockers">{{ b }}</li>
                </ul>
                <p dir="ltr">{{ result.fingerprint }}</p>
            </section>
            <p *ngIf="(pending || pendingBatch) && loading" role="status">در حال ثبت ارزیابی؛ لطفاً منتظر پاسخ بمانید.</p>
            <section *ngIf="pendingBatch && !loading">
                <p role="alert">نتیجه گروه نامشخص؛شناسه مستقل هر مورد محفوظ است.</p>
                <ul>
                    <li *ngFor="let item of pendingBatch">{{ item.id }} / {{ item.operationId }}</li>
                </ul>
                <button (click)="batch()" [disabled]="loading">تکرار همان موارد با شناسه‌های قبلی</button>
            </section>
            <p *ngIf="pending && !loading" role="alert">
                نتیجه نامشخص؛{{ pending.key }}<button (click)="retry()" [disabled]="loading">تکرار همان ارزیابی</button
                ><button (click)="recover()" [disabled]="loading">بازیابی همان عملیات</button>
            </p>
            <label for="assessment-operation">شناسه عملیات قبلی</label
            ><input id="assessment-operation" [(ngModel)]="operationKey" /><button
                (click)="recoverPrevious()"
                [disabled]="busy || !selected || !operationKey"
            >
                بازیابی ارزیابی جلسه قبل
            </button>
            <p role="status">{{ message }}</p>
        </div></loan-page-frame
    >`,
})
export class AssessmentComponent implements OnInit {
    loanTypeTitles: Record<string, string> = {};
    syntheticContext = false;
    view: AssessmentAudience = 'applicant';
    items: JourneyView[] = [];
    selected: JourneyView | null = null;
    history: any[] = [];
    result: AssessmentView | null = null;
    loading = false;
    error = '';
    message = '';
    pending: AssessmentCommand | null = null;
    operationKey = '';
    offset = 0;
    hasMore = false;
    chosen = new Set<string>();
    batchResults: any[] = [];
    pendingBatch: { id: string; operationId: string; expectedRevision: string }[] | null = null;
    constructor(
        private client: AssessmentClient,
        private journeys: JourneyClient,
    ) {}
    get busy() {
        return this.loading || !!this.pending || !!this.pendingBatch;
    }
    ngOnInit() {
        this.load();
    }
    label(v: string) {
        return (
            (
                {
                    PASS: 'موفق',
                    FAIL: 'ناموفق',
                    WARNING: 'هشدار',
                    AUTHORIZATION_REQUIRED: 'مجوز معتبر لازم است',
                    EVIDENCE_UNAVAILABLE: 'شاهد معتبر در دسترس نیست',
                    POLICY_UNRESOLVED: 'سیاست تعیین نشده',
                    NOT_APPLICABLE: 'این شرط اعمال نمی‌شود',
                } as Record<string, string>
            )[v] ?? v
        );
    }
    switchView() {
        this.items = [];
        this.selected = null;
        this.result = null;
        this.history = [];
        this.chosen.clear();
        this.batchResults = [];
        this.offset = 0;
        this.load();
    }
    load() {
        this.loading = true;
        this.error = '';
        this.journeys.list(this.view, this.offset).subscribe({
            next: (r) => {
                this.items = r.items;
                this.hasMore = r.hasMore;
                this.loading = false;
            },
            error: () => {
                this.items = [];
                this.loading = false;
                this.error = 'دامنه یا اتصال معتبر IAM/HR موجود نیست؛داده جایگزین نداریم.';
            },
        });
    }
    page(delta: number) {
        this.offset = Math.max(0, this.offset + delta);
        this.chosen.clear();
        this.load();
    }
    open(item: JourneyView) {
        this.selected = item;
        this.result = null;
        this.history = [];
        this.loadHistory();
    }
    loadHistory() {
        if (this.selected) {
            const id = this.selected.id,
                view = this.view;
            this.client.history(id, view).subscribe({
                next: (r) => {
                    if (this.selected?.id === id && this.view === view) this.history = r;
                },
                error: () => {
                    if (this.selected?.id === id && this.view === view) {
                        this.history = [];
                        this.error = 'سوابق در دامنه مجاز قابل دریافت نیستند.';
                    }
                },
            });
        }
    }
    assess() {
        if (!this.selected || this.busy) return;
        this.pending = {
            id: this.selected.id,
            key: crypto.randomUUID(),
            view: this.view,
            body: { expectedRevision: this.selected.revision },
        };
        this.retry();
    }
    retry() {
        if (!this.pending || this.loading) return;
        this.loading = true;
        this.error = '';
        this.client.assess(this.pending).subscribe({ next: (r) => this.success(r), error: (e) => this.failure(e) });
    }
    success(r: AssessmentView) {
        this.result = r;
        this.pending = null;
        this.loading = false;
        this.message = 'ارزیابی و حسابرسی ثبت شد؛ارسال رسمی انجام نشد.';
        this.loadHistory();
    }
    failure(e: any) {
        this.loading = false;
        this.error =
            e.status === 409
                ? 'درخواست یا منبع تغییر کرده است؛نسخه جدید را بازخوانی کنید.'
                : e.status === 403 || e.status === 404
                  ? 'مجوز دسترسی این درخواست تأیید نشد.'
                  : 'شواهد یا نتیجه عملیات در دسترس نیست؛همان عملیات را بازیابی کنید.';
        if (e.status >= 400 && e.status < 500) this.pending = null;
    }
    recover() {
        if (!this.pending) return;
        this.loading = true;
        this.client.recover(this.pending).subscribe({ next: (r) => this.success(r), error: (e) => this.failure(e) });
    }
    recoverPrevious() {
        if (this.selected) {
            this.pending = {
                id: this.selected.id,
                key: this.operationKey,
                view: this.view,
                body: { expectedRevision: this.selected.revision },
            };
            this.recover();
        }
    }
    read(id: string) {
        if (!this.selected) return;
        this.loading = true;
        this.client.read(this.selected.id, id, this.view).subscribe({
            next: (r) => {
                this.result = r;
                this.loading = false;
            },
            error: (e) => this.failure(e),
        });
    }
    toggle(id: string) {
        this.chosen.has(id) ? this.chosen.delete(id) : this.chosen.add(id);
    }
    batch() {
        if (this.loading || this.pending || this.view !== 'administrator') return;
        if (!this.pendingBatch)
            this.pendingBatch = this.items
                .filter((i) => this.chosen.has(i.id))
                .map((i) => ({ id: i.id, expectedRevision: i.revision, operationId: crypto.randomUUID() }));
        this.loading = true;
        this.client.batch(this.view, this.pendingBatch).subscribe({
            next: (r) => {
                this.batchResults = r.results;
                this.pendingBatch = null;
                this.loading = false;
            },
            error: (e) => {
                this.loading = false;
                this.error = 'نتیجه گروه نامشخص است؛شناسه‌های همان موارد را حفظ و همان گروه را بازیابی/تکرار کنید.';
                if (e.status >= 400 && e.status < 500) this.pendingBatch = null;
            },
        });
    }
    showBatch(result: AssessmentView) {
        this.selected = this.items.find((i) => i.id === result.applicationId) ?? null;
        this.result = result;
        this.loadHistory();
    }
}

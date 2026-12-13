import { ExactAmountPipe, PersianTimestampPipe } from '../../foundation/ui/persian-presentation';
import { WorkflowProgressComponent } from '../../foundation/ui/workflow-progress.component';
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
import { ButtonModule } from 'primeng/button';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { ApplicationDraftClient, DraftListItem } from '../application-drafts/application-draft.component';
import { JourneyAudience, JourneyClient, JourneyCommand, JourneyView } from './journey.client';
import { EditBoundaryDirective, allowEditLeave } from '../../foundation/ui/unsaved-changes';
import { CaseConfigurationComponent } from './case-configuration.component';
import { OfficeWorklistComponent } from './office-worklist.component';
@Component({
    standalone: true,
    imports: [
        ReferenceUiModule,
        CommonModule,
        FormsModule,
        HttpClientModule,
        RouterModule,
        ButtonModule,
        PageFrameComponent,
        WorkflowProgressComponent,
        ExactAmountPipe,
        PersianTimestampPipe,
        EditBoundaryDirective,
        EmployeeProfileComponent,
        OfficeWorklistComponent, CaseConfigurationComponent,
    ],
    templateUrl: './journey.component.html',
    styleUrls: ['../../foundation/ui/application-workspace.scss'],
})
export class JourneyComponent implements OnInit, OnDestroy {
    readonly viewChoices = [{value:'applicant',label:'درخواست‌های من'},{value:'guarantor',label:'درخواست‌های ضمانت من'},
        {value:'manager',label:'کارتابل مدیر'},{value:'administrator',label:'پایش اداری مجاز'}];
    get draftChoices() { return [{value:'',label:'انتخاب کنید'},...this.drafts.map(d=>({value:d.id,label:this.friendlyTitle(this.loanTypeTitles[d.loanTypeRef])}))]; }
    get candidateChoices() { return [{value:'',label:'همکار موردنظر را انتخاب کنید'},...this.candidates.map(c=>({value:c.reference,label:`${c.label} — ${c.unit}`}))]; }
    private personnel = inject(PERSONNEL_PRESENTATION, { optional: true });
    people: ApplicationPeople | null = null;
    peopleError = '';
    candidates: { reference: string; label: string; unit: string }[] = [];
    diagnosticsAllowed = false;
    friendlyTitle = friendlyLoanTitle;
    unitLabel(unit: string | undefined) {
        return unit === 'DEMO_UNIT_NOT_BANK_CURRENCY' ? 'واحد آزمایشی (ریال یا تومان نیست)' : unit || 'واحد تعیین نشده';
    }
    loadPeople(id: string) {
        this.people = null;
        this.peopleError = '';
        this.personnel?.application(id).subscribe({
            next: (p) => {
                if (!this.destroyed && this.selected?.id === id) this.people = p;
            },
            error: () => {
                if (this.selected?.id === id)
                    this.peopleError = 'مشخصات پرسنلی فعلاً در دسترس نیست؛ این وضعیت به معنی رد درخواست نیست.';
            },
        });
        if (this.view === 'applicant')
            this.personnel?.candidates().subscribe({
                next: (r) => {
                    if (!this.destroyed && this.selected?.id === id) this.candidates = r;
                },
                error: () => {
                    this.candidates = [];
                },
            });
    }
    @ViewChild(EditBoundaryDirective) edits?: EditBoundaryDirective;
    step = 'overview';
    caseListOpen = false;
    private routeSubscription?: import('rxjs').Subscription;
    private readSequence = 0;
    private destroyed = false;
    get steps() {
        const all = [
            { id: 'overview', label: 'نمای کلی' },
            { id: 'terms', label: 'شرایط' },
            { id: 'guarantors', label: 'ضامنین' },
            { id: 'manager', label: 'مدیر' },
            { id: 'review', label: 'بازبینی' },
            { id: 'history', label: 'تاریخچه' },
        ];
        return this.view === 'guarantor'
            ? all.filter((s) => ['overview', 'guarantors', 'history'].includes(s.id))
            : this.view === 'manager'
              ? all.filter((s) => ['overview', 'manager', 'history'].includes(s.id))
              : all;
    }
    get workspaceTitle() {
        if (this.view === 'administrator') return 'کارتابل دایره وام';
        return this.view === 'guarantor'
            ? 'درخواست‌های ضمانت من'
            : this.view === 'manager'
              ? 'بررسی درخواست کارکنان'
              : 'درخواست‌های وام من';
    }
    stepEvidence(id: string) {
        const a = this.selected;
        if (!a) return '';
        if (id === 'overview') return 'پرونده ثبت‌شده';
        if (id === 'terms') return a.terms?.amount || a.terms?.months ? 'شرایط ذخیره‌شده' : 'شرایط ثبت نشده';
        if (id === 'guarantors') {
            const rows =
                (this.view === 'guarantor' ? a.guaranteeRequests : a.guarantors)?.filter(
                    (g) => g.state !== 'REPLACED',
                ) ?? [];
            return rows.length
                ? rows.every((g) => g.state === 'ACCEPTED' && g.decisionMaterialRevision === a.materialRevision)
                    ? 'پاسخ معتبر برای این نسخه'
                    : 'پاسخ یا بازبینی لازم است'
                : 'الزام طبق سیاست بررسی می‌شود';
        }
        if (id === 'manager')
            return a.managerDecision
                ? a.managerDecision.materialRevision === a.materialRevision && !this.people?.managerReviewChanged
                    ? 'تصمیم ثبت‌شده'
                    : 'تصمیم مربوط به نسخه قدیمی'
                : 'تصمیم ثبت نشده';
        if (id === 'review')
            return a.state === 'TECHNICALLY_CONFIRMED' ? 'تأیید فنی؛ بدون ارسال' : 'بازبینی و شواهد لازم است';
        return this.events.length + ' رویداد در نمای مجاز';
    }
    get nextTask() {
        if (this.view === 'guarantor') {
            const active = this.selected?.guaranteeRequests?.filter((g) => g.state !== 'REPLACED') ?? [];
            if (
                active.length &&
                active.every(
                    (g) =>
                        ['ACCEPTED', 'REJECTED'].includes(g.state) &&
                        g.decisionMaterialRevision === this.selected?.materialRevision,
                )
            )
                return 'پاسخ شما ثبت شده است؛ ادامه پیگیری با متقاضی است. تغییر اطلاعات درخواست ممکن است به بازبینی دوباره شما نیاز داشته باشد.';
            return 'مسئول اقدام: شما؛ درخواست ضمانت متعلق به خود را بررسی و تصمیم مستقل ثبت کنید.';
        }
        if (this.view === 'manager') {
            if (
                this.people &&
                !this.people.managerReviewChanged &&
                this.selected?.managerDecision?.materialRevision === this.selected?.materialRevision
            )
                return this.selected?.managerDecision?.value === 'REJECTED'
                    ? 'نظر و دلیل شما ثبت شده است؛ متقاضی باید درخواست را اصلاح و پیگیری کند.'
                    : 'بررسی شما ثبت شده است؛ در این مرحله اقدام دوباره لازم نیست. ادامه پیگیری با متقاضی و کارشناس وام است.';
            return 'مسئول اقدام: مدیر مجاز؛ اطلاعات پرونده و نسخه تصمیم را بررسی کنید.';
        }
        if (this.selected?.sourceArchived || this.selected?.draftSourceChanged)
            return 'مسئول اقدام: متقاضی و کارشناس مجاز؛ منبع پرونده تغییر کرده است. نسخه را تطبیق دهید.';
        if (!this.selected?.policyReference) return 'مسئول اقدام: کارشناس مجاز؛ مرجع سیاست ثبت نشده است.';
        if (this.selected?.state === 'INVITED')
            return 'مسئول اقدام: متقاضی؛ دعوت‌نامه و شرایط را مرور و نظر صریح خود را ثبت کنید.';
        const blockers = this.selected?.readiness?.transitionBlockers ?? [];
        if (blockers.includes('GUARANTOR_ACCEPTANCE_INCOMPLETE') && !this.selected?.guarantors?.length)
            return 'مسئول اقدام: متقاضی؛ ضامن پیشنهادی را معرفی کنید تا بتواند مستقل پاسخ دهد.';
        return blockers.length
            ? blockers.map((b: string) => this.blockerLabel(b)).join('؛ ')
            : 'تصمیم‌ها و شواهد را مرور کنید؛ احراز شرایط و ارسال رسمی همچنان نیازمند بررسی مستقل هستند.';
    }
    selectStep(step: string) {
        if (!this.steps.some((s) => s.id === step)) return;
        this.step = step;
        if (this.router)
            void this.router.navigate([], {
                relativeTo: this.route,
                queryParams: { application: this.selected?.id, section: step },
                queryParamsHandling: 'merge',
                replaceUrl: true,
            });
    }
    changeAudience(view: JourneyAudience) {
        if (!allowEditLeave(this.edits, () => this.changeAudience(view))) return;
        this.view = view;
        this.switchView();
    }
    decisionLabel(value: string) {
        return (
            (
                {
                    ACCEPTED: 'پذیرفته شده',
                    REJECTED: 'رد شده',
                    PROPOSED: 'در انتظار پاسخ',
                    REPLACED: 'جایگزین شده؛ سابقه محفوظ',
                    APPROVED: 'تأیید مرحله مدیر',
                } as Record<string, string>
            )[value] ??
            value ??
            'هنوز ثبت نشده'
        );
    }
    blockerLabel(value: string) {
        return (
            (
                {
                    GUARANTOR_ACCEPTANCE_INCOMPLETE: 'مسئول اقدام: ضامن؛ پذیرش ضمانت کامل نیست',
                    MANAGER_REVIEW_INCOMPLETE_OR_STALE: 'مسئول اقدام: مدیر؛ بررسی انجام نشده یا نسخه آن قدیمی است',
                    REAL_IAM_HR_MANAGER_RELATIONSHIPS: 'قرارداد واقعی هویت و رابطه منابع انسانی در دسترس نیست',
                    PRIOR_LOAN_OBLIGATIONS: 'سوابق و تعهدات قبلی باید تأیید شوند',
                    GUARANTOR_ELIGIBILITY_CREDIT: 'صلاحیت و اعتبار ضامن باید تأیید شود',
                    OFFICIAL_DOCUMENTS: 'مدارک رسمی باید بررسی شوند',
                    SUBMISSION_NUMBER_RULE: 'قاعده شماره‌گذاری رسمی تأیید نشده',
                    DATABASE_ROLLOUT: 'استقرار پایگاه داده مجوز ندارد',
                    Q01: 'سیاست آغاز درخواست نیازمند تأیید',
                    Q02: 'انتخاب قانون مؤثر نیازمند تأیید',
                    Q05: 'تقویم و مدت بازپرداخت نیازمند تأیید',
                    Q06: 'تخصیص بازپرداخت نیازمند تأیید',
                    Q07: 'فرمول و گردکردن نیازمند تأیید',
                    APPLICANT_ACTION_REQUIRED: 'اقدام متقاضی لازم است',
                    INVITATION_AVAILABLE: 'دعوت‌نامه در دسترس است',
                } as Record<string, string>
            )[value] ?? value
        );
    }
    actionLabel(value: string) {
        return (
            (
                {
                    create: 'ایجاد گردش پرونده',
                    'save-terms': 'ذخیره شرایط درخواستی',
                    'applicant-decision': 'تصمیم متقاضی',
                    'propose-guarantor': 'معرفی ضامن',
                    'guarantor-decision': 'پاسخ ضامن',
                    'manager-decision': 'تصمیم مدیر',
                    'bind-policy': 'ثبت مرجع سیاست',
                    'bind-invitation': 'دریافت دعوت‌نامه',
                } as Record<string, string>
            )[value] ?? value
        );
    }
    ngOnDestroy() {
        this.destroyed = true;
        this.readSequence++;
        this.routeSubscription?.unsubscribe();
    }
    loanTypeTitles: Record<string, string> = {};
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
        @Optional() private router: Router,
    ) {}
    ngOnInit() {
        const audience = this.route?.snapshot?.data['audience'];
        if (audience === 'guarantor' || audience === 'manager' || audience === 'administrator') this.view = audience;
        this.load();
        this.step = this.view === 'guarantor' ? 'guarantors' : this.view === 'manager' ? 'manager' : 'overview';
        this.routeSubscription = this.route?.queryParamMap?.subscribe((p) => {
            const id = p.get('application'),
                step = p.get('section');
            if (step && this.steps.some((s) => s.id === step)) this.step = step;
            if (id && /^[a-f0-9-]{36}$/i.test(id) && id !== this.selected?.id && !this.loading) this.open(id, false);
        });
        const id = this.route?.snapshot?.queryParamMap.get('application');
        if (id && /^[a-f0-9-]{36}$/i.test(id)) this.open(id, false);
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
    jump(event: Event, id: string) {
        event.preventDefault();
        document.getElementById(id)?.scrollIntoView({ block: 'start' });
    }
    switchView() {
        this.selected = null;
        this.events = [];
        this.notices = [];
        this.offset = 0;
        this.load();
    }
    private listSequence=0;
    load() {
        const seq=++this.listSequence;
        this.loading = true;
        this.error = '';
        this.client.list(this.view, this.offset).subscribe({
            next: (r) => {
                if (seq!==this.listSequence || this.destroyed)return;
                this.loanTypeTitles=Object.fromEntries(r.items.filter(i=>i.loanTypeTitle).map(i=>[i.loanTypeRef,i.loanTypeTitle!]));
                this.items = r.items;
                this.hasMore = r.hasMore;
                this.loading = false;
            },
            error: () => {
                if (seq!==this.listSequence || this.destroyed)return;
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
    open(id: string, updateUrl = true) {
        if (!allowEditLeave(this.edits, () => this.open(id, true))) {
            if (!updateUrl && this.selected && this.router)
                void this.router.navigate([], {
                    relativeTo: this.route,
                    queryParams: { application: this.selected.id, section: this.step },
                    queryParamsHandling: 'merge',
                    replaceUrl: true,
                });
            return;
        }
        this.error = '';
        const sequence = ++this.readSequence;
        this.loading = true;
        this.client.read(id, this.view).subscribe({
            next: (r) => {
                if (sequence !== this.readSequence || this.destroyed) return;
                if(r.loanTypeTitle)this.loanTypeTitles[r.loanTypeRef]=r.loanTypeTitle;
                this.selected = r;
                this.caseListOpen = false;
                this.amount = r.terms?.amount?.value ?? '';
                this.unit = r.terms?.amount?.unit ?? r.invitation?.offer?.unit ?? '';
                this.months = r.terms?.months ?? null;
                this.reason = '';
                this.loading = false;
                if (updateUrl && this.router)
                    void this.router.navigate([], {
                        relativeTo: this.route,
                        queryParams: { application: id, section: this.step },
                        queryParamsHandling: 'merge',
                        replaceUrl: true,
                    });
                this.details();
            },
            error: () => {
                if (sequence !== this.readSequence || this.destroyed) return;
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
        this.loadPeople(this.selected.id);
        const id = this.selected.id;
        const view = this.view;
        this.client.history(id, this.view).subscribe({
            next: (r) => {
                if (!this.destroyed && this.selected?.id === id && this.view === view) this.events = r;
            },
            error: () => {
                this.events = [];
                this.error = 'تاریخچه قابل دریافت نیست.';
            },
        });
        this.client.notifications(id, this.view).subscribe({
            next: (r) => {
                if (!this.destroyed && this.selected?.id === id && this.view === view) this.notices = r;
            },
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
                this.acknowledgeSavedGroup();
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
    private acknowledgeSavedGroup() {
        const action = this.pending?.action;
        this.edits?.saved(
            action === 'save-terms' || action === 'reduce-amount'
                ? 'terms'
                : action === 'propose-guarantor' || action === 'replace-guarantor'
                  ? 'guarantor'
                  : action === 'manager-decision' || action === 'request-correction'
                    ? 'manager'
                    : action?.startsWith('bind-') || action === 'refresh-draft'
                      ? 'references'
                      : 'no-edit-group',
        );
    }
    recover() {
        if (this.pending && this.pending.key !== this.recoveryKey) {
            this.error = 'ابتدا نتیجه همان عملیات جاری را بازیابی کنید؛ ورودی محلی حفظ شده است.';
            return;
        }
        if (!this.pending && !allowEditLeave(this.edits, () => this.recover())) return;
        this.loading = true;
        this.client.recover(this.recoveryKey, this.view).subscribe({
            next: (r) => {
                this.selected = r;
                this.loading = false;
                if (this.pending?.key === this.recoveryKey) {
                    this.acknowledgeSavedGroup();
                    this.pending = null;
                }
                this.message = 'نتیجه قبلی بازیابی شد؛ عملیات تازه ثبت نشد.';
                this.details();
            },
            error: () => {
                this.loading = false;
                this.error = 'نتیجه قابل بازیابی نیست؛عدم ثبت اثبات نمی‌شود.';
            },
        });
    }
}

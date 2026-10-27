import { ButtonModule } from 'primeng/button';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { DynamicFilterModule } from '../../components/dynamic-filter/dynamic-filter.module';
import { IFormStructure } from '../../components/dynamic-filter/form.type';
import { DynamicTableModule } from '../../components/table/dynamic-table.module';
import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, ViewChild, Optional } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { EditBoundaryDirective, allowEditLeave } from '../../foundation/ui/unsaved-changes';
import { PersianTimestampPipe } from '../../foundation/ui/persian-presentation';
import { JalaliDateInputComponent } from '../../foundation/ui/jalali-date-input.component';
import { FormulaClient } from '../versioned-formulas/formula.client';
import { PolicyClient } from '../loan-policies/policy.client';
import { POLICY_UI_CATALOG, PURPOSE_LABELS } from '../loan-policies/policy-value.component';
import { unitLabel } from '../versioned-formulas/formula-presentation';
import { ReviewCase, ReviewClient, ReviewCommand, ReviewEvent, ReviewTarget } from './review.client';
import {
    reviewLabel,
    parameterLabel,
    caseTitle,
    policyValues,
    math,
    reviewDifferences,
    currentEvidence,
} from './review-presentation';
@Component({
    standalone: true,
    imports: [
        ReferenceUiModule,
        ButtonModule,
        DynamicFilterModule,
        DynamicTableModule,
        CommonModule,
        FormsModule,
        HttpClientModule,
        RouterModule,
        PageFrameComponent,
        EditBoundaryDirective,
        PersianTimestampPipe,
        JalaliDateInputComponent,
    ],
    templateUrl: './review.component.html',
    styleUrls: [
        '../../foundation/ui/application-workspace.scss',
        '../../foundation/ui/admin-workspace.scss',
        './review-workspace.scss',
    ],
})
export class ReviewComponent implements OnInit, OnDestroy {
    readonly targetChoices = [{value:'formula',label:'فرمول'},{value:'policy',label:'قانون'}];
    readonly classificationChoices = [{value:'SYNTHETIC_TECHNICAL',label:'مصنوعی فنی'},
        {value:'REVIEWER_SUBMITTED',label:'ارسالی بازبین؛غیرمصوب'}];
    get versionChoices() { return [{value:'',label:'انتخاب کنید'},...this.versions.map(v=>({value:v.id,label:`${v.label} · بازبینی ${v.revision}`}))]; }
    get resubmissionChoices() { return [{value:'',label:'انتخاب کنید'},...this.matchingVersions.map(v=>({value:v.id,label:`${v.label} · بازبینی ${v.revision}`}))]; }
    get previousSourceChoices() { return [{value:'',label:'انتخاب کنید'},...this.previousSources.map(e=>({value:e.id,
        label:`نسخه ${e.result.sourceSnapshot?.version} · بازبینی منبع ${e.result.target.revision} · ${new PersianTimestampPipe().transform(e.recordedAt)}`}))]; }
    get severityChoices() { return this.findingSeverities.map(value=>({value,label:this.label(value)})); }
    get findingFilterChoices() { return [{value:'',label:'همه یافته‌ها'},...this.severityChoices]; }
    get evidenceKindChoices() { return this.evidenceKinds.map(value=>({value,label:this.label(value)})); }
    get evidenceReferenceChoices() { return [{value:'',label:'موجود نیست'},...this.evidenceEvents.map(e=>({value:e.id,
        label:`${e.payload.reference.id} / ${e.payload.reference.version}`}))]; }
    get goldenChoices() { return [{value:'',label:'انتخاب کنید'},...this.goldenEvents.map(e=>({value:e.id,label:`${e.id} / نسل ${e.result.generation}`}))]; }
    get reviewFilters(): IFormStructure[] {
        return [
            {
                type: 'dropdown',
                name: 'type',
                label: 'موضوع',
                column: '4',
                selectOptions: [
                    { label: 'قانون وام', value: 'policy' },
                    { label: 'فرمول', value: 'formula' },
                ],
            },
            {
                type: 'dropdown',
                name: 'state',
                label: 'وضعیت فنی',
                column: '4',
                selectOptions: this.states.map((s) => ({ label: this.stateLabel(s), value: s })),
            },
            { type: 'text', name: 'query', label: 'عنوان یا وضعیت در همین صفحه', column: '4' },
        ];
    }
    filterReview(v: Record<string, any>) {
        this.filterType = v.type ?? '';
        this.filterState = v.state ?? '';
        this.query = v.query ?? '';
    }

    items: ReviewCase[] = [];
    selected: ReviewCase | null = null;
    events: ReviewEvent[] = [];
    loading = false;
    error = '';
    message = '';
    offset = 0;
    hasMore = false;
    pending: ReviewCommand | null = null;
    exported: unknown = null;
    targetType: 'policy' | 'formula' = 'formula';
    versionId = '';
    versions: { id: string; revision: string; label: string }[] = [];
    evaluationDate = '';
    assignmentReference = '';
    comment = '';
    withdrawReason = '';
    recoveryKey = '';
    evidenceKinds = [
        'regulation',
        'business-document',
        'calculation-specification',
        'golden-source',
        'formula-validation',
        'formula-simulation',
        'policy-validation',
        'comparison',
        'impact',
    ];
    evidenceKind = 'golden-source';
    evidenceId = '';
    evidenceVersion = '';
    evidenceFingerprint = '';
    evidenceProvenance = '';
    classification = 'SYNTHETIC_TECHNICAL';
    goldenDate = '';
    goldenInputs: { id: string; unit: string; value: string }[] = [];
    expectedValue = '';
    expectedUnit = '';
    exampleEventId = '';
    precisionEventId = '';
    roundingEventId = '';
    get evidenceEvents() {
        return this.events.filter((e) => e.action === 'evidence');
    }
    findingSeverity = 'WARNING';
    findingCode = '';
    findingParameter = '';
    findingRequirement = '';
    findingMessage = '';
    registerFinding() {
        this.run('comment', {
            comment: this.comment,
            findings: [
                {
                    severity: this.findingSeverity,
                    code: this.findingCode,
                    parameter: this.findingParameter,
                    requirement: this.findingRequirement,
                    message: this.findingMessage,
                },
            ],
        });
    }
    get busy() {
        return this.loading || !!this.pending;
    }
    get goldenEvents() {
        return this.events.filter((e) => e.action === 'golden');
    }
    constructor(
        private client: ReviewClient,
        private formulas: FormulaClient,
        private policies: PolicyClient,
        @Optional() private route: ActivatedRoute | null = null,
        @Optional() private router: Router | null = null,
    ) {}
    ngOnInit() {
        this.initialCase = this.route?.snapshot.queryParamMap.get('case') ?? '';
        this.load();
    }
    stateLabel(state: string) {
        return reviewLabel(state);
    }
    load() {
        if (this.pending) return;
        this.loading = true;
        this.error = '';
        this.client.list(this.offset).subscribe({
            next: (r) => {
                if (this.destroyed) return;
                this.items = r.items;
                this.hasMore = r.hasMore;
                this.loading = false;
                if (this.initialCase) {
                    const id = this.initialCase;
                    this.initialCase = '';
                    this.open(id);
                }
            },
            error: () => {
                this.items = [];
                this.selected = null;
                this.events = [];
                this.loading = false;
                this.error = 'کارتابل قابل دریافت نیست؛مجوز و قرارداد سرویس لازم است.';
            },
        });
    }
    page(delta: number) {
        if (this.busy) return;
        this.offset = Math.max(0, this.offset + delta);
        this.load();
    }
    loadVersions(forCorrection = false) {
        this.error = '';
        const type = forCorrection && this.selected ? this.selected.target.type : this.targetType,
            caseId = this.selected?.id;
        this.targetType = type;
        const receive = (items: any[]) => {
            if (this.destroyed || this.targetType !== type || this.selected?.id !== caseId) return;
            this.versions = items.map((v) => ({
                id: v.id,
                revision: v.revision,
                label:
                    type === 'formula'
                        ? (PURPOSE_LABELS[v.definition.purpose] ?? 'فرمول') + ' · نسخه ' + v.version
                        : 'قانون · نسخه ' + v.version,
            }));
        };
        if (type === 'formula')
            this.formulas.list().subscribe({
                next: (r) => receive(r.items),
                error: () => (this.error = 'نسخه‌های فرمول قابل دریافت نیستند.'),
            });
        else
            this.policies.list('', 0).subscribe({
                next: (r) => receive(r.items),
                error: () => (this.error = 'نسخه‌های قانون قابل دریافت نیستند.'),
            });
    }
    target(): ReviewTarget {
        const version = this.versions.find((v) => v.id === this.versionId);
        if (!version) throw new Error('نسخه صریح انتخاب کنید.');
        return { type: this.targetType, versionId: version.id, revision: version.revision };
    }
    create() {
        if (this.selected) {
            this.error = 'برای پرونده جدید،ابتدا پرونده فعلی را با حفظ کنترل تغییرات ببندید.';
            return;
        }
        try {
            this.command('create', null, { target: this.target() });
        } catch (e) {
            this.error = (e as Error).message;
        }
    }
    open(id: string, confirmed = false) {
        if (this.busy || (!confirmed && !allowEditLeave(this.edits, () => this.open(id, true)))) return;
        const token = ++this.readToken;
        this.loading = true;
        this.error = '';
        this.client.read(id).subscribe({
            next: (r) => {
                this.loading = false;
                if (this.destroyed || token !== this.readToken) return;
                this.selected = r;
                this.targetType = r.target.type;
                this.versionId = '';
                this.conflict = false;
                this.remote = null;
                this.events = [];
                this.history();
                this.resetInputs();
                this.edits?.saved();
                void this.router?.navigate([], {
                    relativeTo: this.route ?? undefined,
                    queryParams: { case: id },
                    queryParamsHandling: 'merge',
                    replaceUrl: true,
                });
            },
            error: () => {
                this.loading = false;
                this.selected = null;
                this.events = [];
                this.error = 'پرونده قابل دریافت نیست؛دسترسی یا سرویس را بررسی کنید.';
            },
        });
    }
    history() {
        if (!this.selected) return;
        const id = this.selected.id,
            revision = this.selected.revision;
        this.historyLoading = true;
        this.client.history(id).subscribe({
            next: (r) => {
                this.historyLoading = false;
                if (this.destroyed || this.selected?.id !== id || this.selected?.revision !== revision) return;
                this.events = r;
            },
            error: () => {
                this.historyLoading = false;
                this.events = [];
                this.error = 'تاریخچه قابل دریافت نیست؛نبود شاهد به معنی تأیید نیست.';
            },
        });
    }
    run(action: string, payload: Record<string, unknown>) {
        if (this.conflict) {
            this.error = 'ابتدا نسخه تازه پرونده را بررسی کنید؛ورودی محلی محفوظ است.';
            return;
        }
        if (this.selected)
            this.command(action, this.selected.id, { expectedRevision: this.selected.revision, ...payload });
    }
    resubmit() {
        try {
            const version = this.matchingVersions.find((v) => v.id === this.versionId);
            if (!version || !this.selected) throw Error('بازبینی تازه همان منبع را صریحاً انتخاب کنید.');
            this.run('resubmit', {
                target: { ...this.selected.target, revision: version.revision },
                evaluationDate: this.evaluationDate,
            });
        } catch (e) {
            this.error = (e as Error).message;
        }
    }
    reference() {
        return {
            kind: this.evidenceKind,
            id: this.evidenceId,
            version: this.evidenceVersion,
            fingerprint: this.evidenceFingerprint,
            provenance: this.evidenceProvenance,
            verification: 'UNVERIFIED_REFERENCE',
        };
    }
    registerEvidence() {
        this.run('evidence', { reference: this.reference() });
    }
    registerGolden() {
        const inputs: Record<string, unknown> = {};
        for (const i of this.goldenInputs) {
            if (!i.id || Object.prototype.hasOwnProperty.call(inputs, i.id)) {
                this.error = 'شناسه ورودی خالی یا تکراری است.';
                return;
            }
            Object.defineProperty(inputs, i.id, {
                value: { type: 'decimal', unit: i.unit, value: i.value },
                enumerable: true,
            });
        }
        this.run('golden', {
            example: {
                classification: this.classification,
                source: this.reference(),
                effectiveDate: this.goldenDate,
                precisionPolicy:
                    this.evidenceEvents.find((e) => e.id === this.precisionEventId)?.payload.reference ?? null,
                roundingPolicy:
                    this.evidenceEvents.find((e) => e.id === this.roundingEventId)?.payload.reference ?? null,
                inputs,
                expected: { type: 'decimal', unit: this.expectedUnit, value: this.expectedValue },
            },
        });
    }
    command(action: string, id: string | null, body: Record<string, unknown>) {
        if (this.busy) return;
        this.pending = { action, id, key: crypto.randomUUID(), body: JSON.parse(JSON.stringify(body)) };
        this.retry();
    }
    retry() {
        if (!this.pending || this.loading) return;
        this.loading = true;
        this.error = '';
        const command = this.pending;
        this.client.execute(command).subscribe({
            next: (r) => {
                if (this.destroyed) return;
                this.selected = r;
                this.pending = null;
                this.loading = false;
                this.conflict = false;
                this.message = 'ثبت شد؛هیچ تأیید بانکی یا فعال‌سازی مالی انجام نشده است.';
                if (['comment', 'request-changes'].includes(command.action)) {
                    this.comment = '';
                    this.findingMessage = '';
                    this.edits?.saved('comment');
                } else if (command.action === 'evidence') this.edits?.saved('evidence');
                else if (command.action === 'golden') this.edits?.saved('golden');
                else if (command.action === 'create') this.edits?.saved('source');
                this.history();
                this.load();
            },
            error: (e) => {
                this.loading = false;
                this.conflict = e.status === 409;
                this.error =
                    e.status === 409
                        ? 'تعارض نسخه یا تغییر منبع؛ورودی محلی حفظ شد. ابتدا نسخه سرور را بررسی کنید.'
                        : e.status === 403
                          ? 'مجوز عملیات یا بازبین تأیید نشده است.'
                          : 'عملیات ناموفق یا نتیجه نامشخص؛شناسه را بازیابی کنید.';
                if (e.status >= 400 && e.status < 500) this.pending = null;
                else this.recoveryKey = command.key;
            },
        });
    }
    recover() {
        if (this.loading || !this.recoveryKey) return;
        this.loading = true;
        this.client.recover(this.recoveryKey).subscribe({
            next: (r) => {
                this.loading = false;
                this.recovered = r;
                if (!this.selected && !this.edits?.dirty) {
                    this.selected = r;
                    this.history();
                }
                if (this.pending?.key === this.recoveryKey) this.pending = null;
                this.message = 'نتیجه ثبت‌شده بازیابی شد؛ورودی محلی جایگزین نشد.';
            },
            error: () => {
                this.loading = false;
                this.error = 'نتیجه قابل بازیابی نیست؛عدم ثبت اثبات نمی‌شود.';
            },
        });
    }
    export() {
        if (this.selected)
            this.client.export(this.selected.id).subscribe({
                next: (r) => (this.exported = r),
                error: () => (this.error = 'بسته شواهد قابل دریافت نیست.'),
            });
    }
    @ViewChild(EditBoundaryDirective) edits?: EditBoundaryDirective;
    label = reviewLabel;
    parameter = parameterLabel;
    title = caseTitle;
    policyValues = policyValues;
    expression = math;
    unit = unitLabel;
    section = 'summary';
    sections = [
        { id: 'summary', label: 'خلاصه و اقدام بعدی' },
        { id: 'source', label: 'نسخه ارسالی' },
        { id: 'changes', label: 'تغییرات نسخه' },
        { id: 'findings', label: 'اعتبارسنجی و موانع' },
        { id: 'evidence', label: 'شواهد و آزمایش‌ها' },
        { id: 'comments', label: 'نظر و یافته بازبین' },
        { id: 'corrections', label: 'اصلاح و ارسال مجدد' },
        { id: 'history', label: 'تاریخچه' },
    ];
    filterType = '';
    filterState = '';
    query = '';
    states = [
        'DRAFT',
        'SUBMITTED_FOR_REVIEW',
        'UNDER_REVIEW',
        'CHANGES_REQUESTED',
        'READY_FOR_AUTHORIZED_DECISION',
        'WITHDRAWN',
    ];
    conflict = false;
    remote: ReviewCase | null = null;
    recovered: ReviewCase | null = null;
    historyLoading = false;
    initialCase = '';
    destroyed = false;
    readToken = 0;
    comparisonId = '';
    intent = '';
    variables: any[] = [];
    variableError = '';
    get visibleItems() {
        return this.items.filter(
            (r) =>
                (!this.filterType || r.target.type === this.filterType) &&
                (!this.filterState || r.state === this.filterState) &&
                (!this.query ||
                    (this.title(r) + ' ' + this.stateLabel(r.state) + ' ' + r.sourceSnapshot?.version).includes(
                        this.query,
                    )),
        );
    }
    get current() {
        return this.selected;
    }
    get previousSources() {
        const seen = new Set<string>();
        return this.events.filter((e) => {
            const key = e.result.contentFingerprint;
            if (!e.result.sourceSnapshot || seen.has(key) || key === this.selected?.contentFingerprint) return false;
            seen.add(key);
            return true;
        });
    }
    get comparison() {
        return this.previousSources.find((e) => e.id === this.comparisonId)?.result;
    }
    get differences() {
        return this.comparison && this.selected
            ? reviewDifferences(this.comparison.sourceSnapshot, this.selected.sourceSnapshot, this.selected.target.type)
            : [];
    }
    get corrections() {
        return this.events.filter((e) => e.action === 'request-changes');
    }
    get findings() {
        return this.selected?.diagnostics?.findings ?? [];
    }
    isCurrent(e: ReviewEvent) {
        return !!this.selected && currentEvidence(e, this.selected);
    }
    get nextAction() {
        return (
            (
                {
                    DRAFT: 'نویسنده: نسخه و شواهد را بررسی و برای بازبینی فنی ارسال کنید.',
                    SUBMITTED_FOR_REVIEW: 'در انتظار تخصیص بازبین از مسیر دارای اختیار هستیم.',
                    UNDER_REVIEW: 'بازبین تخصیص‌یافته: یافته‌ها را ثبت کنید و در صورت نیاز اصلاح بخواهید.',
                    CHANGES_REQUESTED: 'درخواست اصلاح را بخوانید؛بازگشت و ارسال مجدد باید طبق اختیار سرور انجام شود.',
                    READY_FOR_AUTHORIZED_DECISION:
                        'بسته فنی آماده است؛تصمیم رسمی بانکی و فعال‌سازی همچنان در دسترس نیست.',
                    WITHDRAWN: 'این پرونده بسته و محفوظ است؛عملیات تازه مجاز نیست.',
                } as Record<string, string>
            )[this.selected?.state ?? ''] ?? 'پرونده‌ای را برای بررسی باز کنید.'
        );
    }
    get saveState() {
        return this.pending
            ? this.loading
                ? 'در حال ثبت یا پیگیری همان عملیات'
                : 'نتیجه نامشخص؛پیگیری همان عملیات لازم است'
            : this.loading
              ? 'در حال ارتباط با سرویس'
              : this.conflict
                ? 'تعارض؛ورودی محلی محفوظ است'
                : this.edits?.dirty
                  ? 'ورودی محلی ذخیره‌نشده'
                  : this.message
                    ? 'نتیجه عملیات دریافت شده'
                    : 'اطلاعات دریافت‌شده از سرور';
    }
    switchSection(id: string) {
        if (!this.sections.some((s) => s.id === id)) return;
        this.section = id;
        this.intent = '';
        queueMicrotask(() => document.getElementById('review-section-heading')?.focus());
    }
    ask(action: string) {
        this.intent = action;
    }
    confirmAction() {
        const a = this.intent;
        this.intent = '';
        if (a === 'submit' || a === 'prepare-decision') this.run(a, { evaluationDate: this.evaluationDate });
        if (a === 'request-changes') this.run(a, { comment: this.comment });
        if (a === 'withdraw') this.run(a, { reason: this.withdrawReason });
        if (a === 'return') this.run(a, {});
        if (a === 'resubmit') this.resubmit();
    }
    resetInputs() {
        this.comment = '';
        this.findingMessage = '';
        this.assignmentReference = '';
        this.withdrawReason = '';
        this.evidenceId = '';
        this.evidenceVersion = '';
        this.evidenceFingerprint = '';
        this.evidenceProvenance = '';
        this.expectedValue = '';
        this.goldenInputs = [];
        this.exampleEventId = '';
        this.comparisonId = '';
        this.intent = '';
        this.evaluationDate = '';
        this.goldenDate = '';
        this.expectedUnit = '';
        this.precisionEventId = '';
        this.roundingEventId = '';
        this.findingCode = '';
        this.findingParameter = '';
        this.findingRequirement = '';
        this.classification = 'SYNTHETIC_TECHNICAL';
    }
    sourceLink(s: ReviewCase) {
        return s.target.type === 'formula'
            ? '/loan/configuration/formula-definitions'
            : '/loan/configuration/loan-policies';
    }
    sourceQuery(s: ReviewCase, historical = true) {
        return s.target.type === 'formula'
            ? { formula: s.target.versionId, ...(historical ? { revision: s.target.revision } : {}) }
            : { policy: s.target.versionId };
    }
    inspectServer() {
        if (!this.selected || this.busy) return;
        const id = this.selected.id;
        this.loading = true;
        this.client.read(id).subscribe({
            next: (r) => {
                this.loading = false;
                if (!this.destroyed && this.selected?.id === id) this.remote = r;
            },
            error: () => {
                this.loading = false;
                this.error = 'نسخه سرور در دسترس نیست؛ورودی محلی محفوظ است.';
            },
        });
    }
    acceptRemote() {
        if (!this.remote || this.busy) return;
        this.selected = this.remote;
        this.remote = null;
        this.conflict = false;
        this.error = '';
        this.history();
        this.message = 'نسخه سرور دریافت شد؛متن محلی حفظ شده است. آن را بازبینی و صریحاً ثبت کنید.';
    }
    loadRegistry() {
        this.formulas.catalog().subscribe({
            next: (r) => (this.variables = r.variables),
            error: () => (this.variableError = 'شرح متغیرها در دسترس نیست؛هیچ مقدار پیش‌فرضی جایگزین نشد.'),
        });
    }
    ngOnDestroy() {
        this.destroyed = true;
        this.readToken++;
    }
    findingSeverities = ['ERROR', 'WARNING', 'APPROVAL_REQUIRED', 'EXTERNAL_DEPENDENCY'];
    policyFields = POLICY_UI_CATALOG.fields;
    get sectionTitle() {
        return this.sections.find((s) => s.id === this.section)?.label ?? 'جزئیات';
    }
    findingFilter = '';
    findingLimit = 10;
    get filteredFindings() {
        return this.findings.filter((f: any) => !this.findingFilter || f.severity === this.findingFilter);
    }
    get visibleFindings() {
        return this.filteredFindings.slice(0, this.findingLimit);
    }
    get commentEvents() {
        return this.events.filter((e) => ['comment', 'request-changes'].includes(e.action));
    }
    get matchingVersions() {
        return this.versions.filter((v) => v.id === this.selected?.target.versionId);
    }
    get canResubmit() {
        return ['DRAFT', 'CHANGES_REQUESTED', 'UNDER_REVIEW', 'READY_FOR_AUTHORIZED_DECISION'].includes(
            this.selected?.state ?? '',
        );
    }
    get sourceVariables() {
        return (this.selected?.sourceSnapshot?.graph?.variables ?? []).map(
            (id: string) =>
                this.variables.find((v) => v.id === id) ?? {
                    label: 'شرح این متغیر هنوز دریافت نشده؛فهرست را دریافت کنید',
                    unit: 'نامشخص',
                    origin: 'unknown',
                },
        );
    }
    exampleInputs(e: ReviewEvent) {
        return Object.entries(e.payload.example?.inputs ?? {}).map(([id, value]: [string, any]) => ({
            label: this.variables.find((v) => v.id === id)?.label ?? 'متغیر با شرح دریافت‌نشده',
            unit: value.unit,
            value: value.value,
        }));
    }
    get dependencies() {
        const s = this.selected?.sourceSnapshot;
        if (!s) return [];
        if (this.selected?.target.type === 'formula')
            return (s.graph?.references ?? []).map((v: string) => {
                const [id, revision] = v.split('@');
                return { id, revision, label: 'مرجع ثابت فرمول' };
            });
        const c = s.configuration ?? {},
            out: any[] = [];
        for (const key of [
            'amountFormula',
            'capacityFormula',
            'insuranceFormula',
            'interestFormula',
            'feeFormula',
            'durationFormula',
        ])
            if (c[key]?.id) out.push({ ...c[key], label: parameterLabel(key) });
        for (const period of c.periods ?? []) {
            if (period.durationFormula?.id) out.push({ ...period.durationFormula, label: 'فرمول مدت دوره' });
            for (const f of period.formulas ?? [])
                if (f.reference?.id) out.push({ ...f.reference, label: PURPOSE_LABELS[f.purpose] ?? 'فرمول دوره' });
        }
        return out;
    }
    changeTargetType(type: 'policy' | 'formula', confirmed = false) {
        if (this.busy || (!confirmed && !allowEditLeave(this.edits, () => this.changeTargetType(type, true)))) return;
        this.targetType = type;
        this.versions = [];
        this.versionId = '';
    }
    closeCase(confirmed = false) {
        if (this.busy || (!confirmed && !allowEditLeave(this.edits, () => this.closeCase(true)))) return;
        this.selected = null;
        this.events = [];
        this.remote = null;
        this.conflict = false;
        this.resetInputs();
        this.edits?.saved();
    }
}

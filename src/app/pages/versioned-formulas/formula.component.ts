import { LoanAdministrationNavComponent } from '../../shared/loan-administration-nav.component';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { DynamicTableModule } from '../../components/table/dynamic-table.module';
import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, ViewChild, Optional } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { FormulaClient, FormulaCommand, FormulaDefinition, FormulaNode, FormulaVariable, FormulaVersion } from './formula.client';
import { ExpressionEditorComponent, literal } from './expression-editor.component';
import { FormulaBuilderComponent, astToTokens, inferAstUnit } from './formula-builder.component';
import { EditBoundaryDirective, allowEditLeave } from '../../foundation/ui/unsaved-changes';
import {
    expressionInputs,
    readableExpression,
    unitLabel,
    variableHelp,
    decimalInputValid,
} from './formula-presentation';
import { formulaDifferences, FormulaDifference, historySnapshots, versionKey } from './formula-version-presentation';
import { FormulaVersionWorkspaceComponent } from './formula-version-workspace.component';
@Component({
    standalone: true,
    imports: [
        LoanAdministrationNavComponent,
        ReferenceUiModule,
        ButtonModule,
        DialogModule,
        DynamicTableModule,
        CommonModule,
        FormsModule,
        HttpClientModule,
        RouterModule,
        PageFrameComponent,
        ExpressionEditorComponent,
        FormulaBuilderComponent,
        EditBoundaryDirective,
        FormulaVersionWorkspaceComponent,
    ],
    templateUrl: './formula.component.html',
    styleUrls: [
        '../../foundation/ui/application-workspace.scss',
        '../../foundation/ui/admin-workspace.scss',
        './formula-workspace.scss',
    ],
})
export class FormulaComponent implements OnInit, OnDestroy {
    get purposeChoices() { return this.purposes.map(p=>({value:p,label:this.categoryLabel(p)})); }
    goTo(id: string) {
        if (!['formula-editor', 'formula-simulation'].includes(id)) return;
        const el = document.getElementById(id);
        el?.focus({ preventScroll: true });
        el?.scrollIntoView({ block: 'start' });
    }
    historical = false;
    closed = true;
    advancedMode = false;
    builderError = '';
    previewDialogVisible = false;
    previewVersion: FormulaVersion | null = null;
    openFormulaPreview(v: FormulaVersion) {
        this.previewVersion = v;
        this.previewDialogVisible = true;
    }
    deleteDraftVersion(v: FormulaVersion) {
        if (this.busy || this.pending || v.lifecycle !== 'draft') return;
        const name = this.formulaTitle(v) !== '—' ? this.formulaTitle(v) : this.categoryLabel(v.definition.purpose);
        if (!window.confirm(`پیش‌نویس «${name}» (نسخه ${v.version}) حذف شود؟`)) return;
        this.busy = true;
        this.error = '';
        this.client.deleteDraft(v.id).subscribe({
            next: () => {
                this.busy = false;
                this.items = this.items.filter((x) => x.id !== v.id);
                if (this.selected?.id === v.id) {
                    this.selected = null;
                    this.closed = true;
                }
                this.message = 'پیش‌نویس فرمول حذف شد.';
                this.load();
            },
            error: (e) => {
                this.busy = false;
                this.error = e?.error?.message || 'حذف پیش‌نویس انجام نشد.';
            },
        });
    }
    formulaTitle(v: FormulaVersion): string {
        return v?.definition?.title?.trim() || '—';
    }
    formulaReadable(v: FormulaVersion): string {
        return readableExpression(v.definition.expression, this.variables, this.referenceVersions);
    }
    refreshCatalog() {
        this.client.catalog().subscribe({
            next: (r) => {
                this.variables = r.variables;
                this.purposes = r.purposes;
                this.categories = r.categories ?? [];
            },
        });
    }
    onBuilderNode(node: FormulaNode) {
        const inferred = inferAstUnit(node, this.variables);
        const nextResult =
            inferred && inferred !== 'boolean'
                ? { ...this.definition.result, unit: inferred }
                : this.definition.result;
        this.definition = { ...this.definition, result: nextResult, expression: node };
        this.changed();
    }
    conflict = false;
    remote: FormulaVersion | null = null;
    localRecovery: FormulaDefinition | null = null;
    events: any[] = [];
    historyLoading = false;
    historyLoaded = false;
    historyError = '';
    comparisonKey = '';
    comparisonBefore: FormulaVersion | null = null;
    referenceSnapshots: FormulaVersion[] = [];
    recovered: unknown = null;
    destroyed = false;
    key = versionKey;
    referenceStatus = '';
    comparisonEvidence: any[] = [];
    get resultUnitChoices(): { label: string; value: string }[] {
        const codes = new Set<string>([
            'scalar',
            'count',
            'money:unspecified',
            'rate:unspecified',
            'duration:unspecified',
            ...this.variables.map((v) => v.unit).filter(Boolean),
        ]);
        return [...codes].map((value) => ({ label: unitLabel(value), value }));
    }
    resetExpression() {
        if (this.readOnly || this.busy || this.pending) return;
        this.definition = { ...this.definition, expression: literal() };
        this.advancedMode = false;
        this.changed();
    }
    get readOnly() {
        return this.historical || this.closed || (!!this.selected && this.selected.lifecycle !== 'draft');
    }
    get saveState() {
        return this.pending
            ? this.busy
                ? 'در حال ذخیره / پیگیری'
                : 'نتیجه نامشخص؛ بازیابی لازم است'
            : this.conflict
              ? 'تعارض؛ ورودی محلی محفوظ است'
              : this.error
                ? 'عملیات ناموفق؛ ورودی محفوظ است'
                : this.edits?.dirty
                  ? 'ذخیره‌نشده'
                  : this.selected
                    ? 'نسخهٔ ثبت‌شده دریافت شده'
                    : 'پیش‌نویس جدید';
    }
    get referenceVersions() {
        return [
            ...new Map(
                [
                    ...this.items,
                    ...historySnapshots(this.events),
                    ...this.referenceSnapshots,
                    ...(this.result?.dependencySnapshots ?? []),
                ].map((v) => [versionKey(v), v]),
            ).values(),
        ];
    }
    get differences() {
        return this.comparisonBefore && this.selected
            ? formulaDifferences(this.comparisonBefore.definition, this.selected.definition)
            : [];
    }
    get recoveryMath() {
        return this.localRecovery
            ? readableExpression(this.localRecovery.expression, this.variables, this.referenceVersions)
            : '';
    }
    technicalStatusFor(v: FormulaVersion | null) {
        return [...this.events, ...this.comparisonEvidence, { result: this.result }].some(
            (e) =>
                e.result?.validationState === 'STRUCTURALLY_VALID' &&
                e.result.formulaSnapshot?.id === v?.id &&
                e.result.formulaSnapshot?.revision === v?.revision,
        )
            ? 'بررسی فنی همین ثبت نسخه ثبت شده؛ تصویب بانکی نیست'
            : 'شاهد بررسی فنی همین ثبت نسخه هنوز دریافت نشده';
    }
    get technicalStatus() {
        return this.technicalStatusFor(this.selected);
    }
    get lastRecordedAt() {
        return (
            this.events
                .filter(
                    (e) =>
                        ['create', 'edit', 'copy'].includes(e.action) &&
                        this.eventSnapshot(e)?.id === this.selected?.id &&
                        this.eventSnapshot(e)?.revision === this.selected?.revision,
                )
                .at(-1)?.recordedAt ?? null
        );
    }
    get variableDelta() {
        const a: any = this.comparisonBefore,
            b: any = this.selected;
        if (!Array.isArray(a?.graph?.variables) || !Array.isArray(b?.graph?.variables)) return null;
        const name = (id: string) => this.variables.find((v) => v.id === id)?.label ?? 'متغیر خارج از فهرست';
        return {
            added: b.graph.variables.filter((id: string) => !a.graph.variables.includes(id)).map(name),
            removed: a.graph.variables.filter((id: string) => !b.graph.variables.includes(id)).map(name),
        };
    }
    get dependencies() {
        return ((this.selected as any)?.graph?.references ?? []).map((r: string) => {
            const [id, revision] = r.split('@');
            const v = this.referenceVersions.find((v) => v.id === id && v.revision === revision);
            return {
                id,
                revision,
                label: v ? this.versionLabel(v) : 'ثبت دقیق نسخه در فهرست دریافت‌شده نیست؛ ارجاع خودکار تغییر نمی‌کند',
            };
        });
    }
    math(v: FormulaVersion) {
        return readableExpression(v.definition.expression, this.variables, this.referenceVersions);
    }
    versionLabel(v: FormulaVersion) {
        return `${this.categoryLabel(v.definition.purpose)} · نسخه ${v.version} · بازبینی ${v.revision} · ${this.math(v).slice(0, 70)} · شناسه کوتاه ${(v.formulaId ?? v.id).slice(0, 8)}`;
    }
    diffText(d: FormulaDifference, value: string) {
        if (d.path.endsWith('.id'))
            return (
                this.variables.find((v) => v.id === value)?.label ??
                (this.referenceVersions
                    .filter((v) => v.id === value)
                    .map((v) => this.categoryLabel(v.definition.purpose) + ' · نسخه ' + v.version)
                    .join(' / ') ||
                    'مرجع خارج از فهرست؛ جزئیات در نمای فنی')
            );
        return (
            (
                {
                    literal: 'مقدار ثابت',
                    variable: 'متغیر',
                    formula: 'مرجع فرمول',
                    binary: 'عملگر دو عبارتی',
                    function: 'تابع',
                    if: 'شرط',
                    decimal: 'اعشاری',
                    boolean: 'منطقی',
                    abs: 'قدر مطلق',
                    min: 'کمینه',
                    max: 'بیشینه',
                } as any
            )[value] ??
            this.categories.find((c) => c.id === value)?.label ??
            this.unit(value)
        );
    }
    actionLabel(action: string) {
        return (
            (
                {
                    create: 'ایجاد پیش‌نویس',
                    edit: 'ویرایش پیش‌نویس',
                    copy: 'کپی در نسخه جدید',
                    validate: 'اعتبارسنجی فنی',
                    preview: 'آزمایش مصنوعی',
                    compare: 'مقایسه',
                    readiness: 'بررسی آمادگی',
                    impact: 'بررسی ارجاع‌ها',
                } as any
            )[action] ?? 'رویداد فنی'
        );
    }
    eventSnapshot(e: any): FormulaVersion | null {
        return e.result?.definition ? e.result : (e.result?.formulaSnapshot ?? null);
    }
    addReferenceSnapshot(v: FormulaVersion) {
        this.referenceSnapshots = [...this.referenceSnapshots.filter((x) => versionKey(x) !== versionKey(v)), v];
    }
    inspectReference(id: string, revision: string) {
        this.referenceStatus = 'در حال بررسی مرجع دقیق…';
        this.client.history(id).subscribe({
            next: (events) => {
                if (this.destroyed) return;
                const v = historySnapshots(events).find((v) => v.id === id && v.revision === revision);
                if (v) {
                    this.addReferenceSnapshot(v);
                    this.referenceStatus = 'ثبت دقیق نسخه از تاریخچه مجاز دریافت شد؛ مرجع تغییر نکرد.';
                } else this.referenceStatus = 'ثبت دقیق نسخه در پاسخ مجاز پیدا نشد؛ جایگزینی انجام نشد.';
            },
            error: () => (this.referenceStatus = 'بررسی مرجع مجاز نیست یا سرویس در دسترس نیست؛ مرجع موجود حفظ شد.'),
        });
    }
    compareSnapshots() {
        this.comparisonBefore = this.referenceVersions.find((v) => versionKey(v) === this.comparisonKey) ?? null;
    }
    compareEvidence() {
        const v = this.comparisonBefore;
        if (!v) return;
        this.client.history(v.id).subscribe({
            next: (r) => {
                if (
                    this.destroyed ||
                    this.comparisonBefore?.id !== v.id ||
                    this.comparisonBefore?.revision !== v.revision
                )
                    return;
                this.comparisonEvidence = r;
            },
            error: () =>
                (this.historyError = 'شاهد نسخه مبنا قابل دریافت نیست؛ این وضعیت به معنی رد یا تأیید آن نیست.'),
        });
    }
    changePurpose(purpose: string) {
        if (this.selected || this.pending || this.busy) return;
        this.definition.purpose = purpose;
        this.changed();
    }
    closeEditor(confirmed = false) {
        if (this.busy || this.pending || (!confirmed && !allowEditLeave(this.edits, () => this.closeEditor(true))))
            return;
        this.closed = true;
        this.message = 'ویرایشگر بسته شد؛ برای ادامه یک نسخه را صریحاً باز کنید.';
    }
    viewHistory(v: FormulaVersion, confirmed = false) {
        if (this.busy || this.pending || (!confirmed && !allowEditLeave(this.edits, () => this.viewHistory(v, true))))
            return;
        this.selected = JSON.parse(JSON.stringify(v));
        this.definition = JSON.parse(JSON.stringify(v.definition));
        this.historical = true;
        this.closed = false;
        this.output = null;
        this.comparisonBefore = null;
        this.edits?.saved();
        this.setUrl(v, true);
    }
    inspectServer() {
        if (!this.selected || this.busy || this.pending) return;
        const id = this.selected.id;
        this.busy = true;
        this.client.read(id).subscribe({
            next: (r) => {
                this.busy = false;
                if (this.destroyed || this.selected?.id !== id) return;
                this.remote = r;
            },
            error: () => {
                this.busy = false;
                this.error = 'نسخه سرور قابل بررسی نیست؛ ورودی شما محفوظ است.';
            },
        });
    }
    reloadRemote(confirmed = false) {
        if (!this.remote || this.busy || this.pending) return;
        if (!confirmed && !allowEditLeave(this.edits, () => this.reloadRemote(true))) return;
        this.localRecovery = JSON.parse(JSON.stringify(this.definition));
        const r = this.remote;
        this.selected = JSON.parse(JSON.stringify(r));
        this.definition = JSON.parse(JSON.stringify(r.definition));
        this.error = '';
        this.historical = false;
        this.conflict = false;
        this.remote = null;
        this.output = null;
        this.edits?.saved();
        this.setUrl(r);
    }
    reapplyExpression() {
        if (!this.localRecovery || this.readOnly || this.busy || this.pending) return;
        this.definition.expression = JSON.parse(JSON.stringify(this.localRecovery.expression));
        this.definition.result = JSON.parse(JSON.stringify(this.localRecovery.result));
        this.changed();
        this.message = 'عبارت قبلی فقط در ورودی محلی اعمال شد؛ تفاوت‌ها را بررسی و صریحاً ذخیره کنید.';
    }
    setUrl(v: FormulaVersion, historical = false) {
        const q = this.route?.snapshot.queryParamMap;
        if (q?.get('formula') === v.id && q.get('revision') === (historical ? v.revision : null)) return;
        void this.router?.navigate([], {
            relativeTo: this.route ?? undefined,
            queryParams: { formula: v.id, revision: historical ? v.revision : null },
            queryParamsHandling: 'merge',
            replaceUrl: true,
        });
    }
    ngOnDestroy() {
        this.destroyed = true;
    }
    @ViewChild(EditBoundaryDirective) edits?: EditBoundaryDirective;
    unit = unitLabel;
    help = variableHelp;
    validDecimal = decimalInputValid;
    previewSignature = '';
    changed() {
        this.edits?.mark('formula');
    }
    get expressionText() {
        return readableExpression(this.definition.expression, this.variables, this.referenceVersions);
    }
    get localIssues() {
        const issues = expressionInputs(this.definition.expression, this.variables, this.referenceVersions).issues;
        return !this.advancedMode && this.builderError ? [this.builderError, ...issues] : issues;
    }
    get savedDefinitionMatches() {
        return !!this.selected && JSON.stringify(this.selected.definition) === JSON.stringify(this.definition);
    }
    get requiredInputs() {
        return expressionInputs(
            (this.selected?.definition ?? this.definition).expression,
            this.variables,
            this.referenceVersions,
        );
    }
    get simulationIssues() {
        return [
            ...this.requiredInputs.issues,
            ...this.requiredInputs.variables
                .filter((v) => !decimalInputValid(this.inputs[v.id]))
                .map((v) => 'ورودی مصنوعی «' + v.label + '» لازم است؛ عدد اعشاری معتبر وارد کنید.'),
        ];
    }
    get resultIsStale() {
        return (
            !this.savedDefinitionMatches ||
            this.result?.formulaSnapshot?.id !== this.selected?.id ||
            this.result?.formulaSnapshot?.revision !== this.selected?.revision ||
            this.previewSignature !== JSON.stringify(this.previewBody())
        );
    }
    previewBody() {
        const values: Record<string, unknown> = {};
        for (const v of this.requiredInputs.variables)
            if (this.inputs[v.id] !== undefined && this.inputs[v.id] !== '')
                values[v.id] = { type: v.type, unit: v.unit, value: this.inputs[v.id] };
        return { expectedRevision: this.selected?.revision, inputs: values };
    }
    loading = false;
    busy = false;
    error = '';
    message = '';
    items: FormulaVersion[] = [];
    listQuery = '';
    readonly searchOptions: import('../../components/dynamic-filter/form.type').IFormStructure[] = [
        {type: 'text', name: 'query', label: 'هدف فرمول، شناسه یا شماره نسخه', column: '12'},
    ];

    get filteredVersions() {
        const normalize = (value: string) => value.replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 1776)).toLocaleLowerCase('fa');
        const query = normalize(this.listQuery.trim());
        if (!query) return this.items;
        return this.items.filter(version =>
            normalize([version.definition.title ?? '', this.categoryLabel(version.definition.purpose), version.formulaId, version.id,
                version.version, version.revision].join(' ')).includes(query));
    }
    variables: FormulaVariable[] = [];
    purposes: string[] = [];
    selected: FormulaVersion | null = null;
    comparisonId = '';
    inputs: Record<string, string> = {};
    output: unknown = null;
    pending: FormulaCommand | null = null;
    recoveryKey = '';
    definition: FormulaDefinition = {
        language: 'loan-ast-v1',
        purpose: 'total-loan',
        result: { type: 'decimal', unit: 'scalar' },
        expression: literal(),
    };
    constructor(
        private client: FormulaClient,
        @Optional() private router: Router | null = null,
        @Optional() private route: ActivatedRoute | null = null,
    ) {}
    ngOnInit() {
        this.load();
        const id = this.route?.snapshot.queryParamMap.get('formula'),
            revision = this.route?.snapshot.queryParamMap.get('revision');
        if (id) {
            if (revision) {
                this.historyLoading = true;
                this.client.history(id).subscribe({
                    next: (events) => {
                        this.historyLoading = false;
                        if (this.destroyed) return;
                        const v = historySnapshots(events).find((v) => v.id === id && v.revision === revision);
                        if (v) {
                            this.events = events;
                            this.historyLoaded = true;
                            this.viewHistory(v, true);
                        } else this.error = 'snapshot تاریخی درخواست‌شده در پاسخ مجاز پیدا نشد؛ نسخه جدید جایگزین نشد.';
                    },
                    error: () => {
                        this.historyLoading = false;
                        this.error = 'بازیابی تاریخچه مجاز نیست یا سرویس در دسترس نیست.';
                    },
                });
            } else this.open({ id } as FormulaVersion);
        }
    }
    get result(): any {
        return this.output;
    }
    diagnostic(code: string) {
        const messages: Record<string, string> = {
            ROUNDING_APPROVAL_REQUIRED: 'تقسیم به گردکردن مصوب نیاز دارد؛ سیاست حدسی اعمال نمی‌شود.',
            DIVISION_BY_ZERO: 'تقسیم بر صفر مجاز نیست.',
            INVALID_AST: 'متغیر یا ورودی لازم فراهم نشده است.',
            INVALID_EXACT_DECIMAL: 'مقدار اعشاری معتبر لازم است.',
            UNKNOWN_VARIABLE: 'متغیر در فهرست مجاز نیست.',
            UNIT_MISMATCH: 'واحد دو عبارت با هم سازگار نیست.',
            RESULT_TYPE_UNIT_MISMATCH: 'نوع یا واحد نتیجه با عبارت سازگار نیست.',
            UNSUPPORTED_UNIT_PRODUCT: 'ضرب این واحدها پشتیبانی نمی‌شود.',
            UNSUPPORTED_UNIT_DIVISION: 'تقسیم این واحدها پشتیبانی نمی‌شود.',
            FORMULA_REFERENCE_MISSING: 'نسخه دقیق فرمول مرجع در دسترس نیست.',
            CIRCULAR_FORMULA_DEPENDENCY: 'ارجاع دوری بین فرمول‌ها مجاز نیست.',
            EXPRESSION_RESOURCE_LIMIT: 'پیچیدگی عبارت از حد فنی فراتر است.',
            INPUT_TYPE_UNIT_MISMATCH: 'نوع یا واحد ورودی با متغیر سازگار نیست.',
            UNEXPECTED_VARIABLE_INPUT: 'ورودی اضافی در عبارت استفاده نشده است.',
        };
        return messages[code] ?? 'بررسی سرور با این تشخیص متوقف شد: ' + code;
    }
    categories: { id: string; label: string }[] = [];
    categoryLabel(id: string) {
        return this.categories.find((c) => c.id === id)?.label ?? id;
    }
    load() {
        this.loading = true;
        this.error = '';
        this.client.catalog().subscribe({
            next: (r) => {
                this.variables = r.variables;
                this.purposes = r.purposes;
                this.categories = r.categories ?? [];
            },
            error: () => {
                this.error = 'مجوز یا قرارداد سرویس قابل تأیید نیست.';
            },
        });
        this.client.list().subscribe({
            next: (r) => {
                this.items = r.items;
                this.loading = false;
            },
            error: () => {
                this.items = [];
                this.loading = false;
                this.error = 'دریافت فرمول‌ها ناموفق بود؛ داده جایگزین نمایش داده نمی‌شود.';
            },
        });
    }
    newDraft(confirmed = false) {
        if (this.busy || this.pending || (!confirmed && !allowEditLeave(this.edits, () => this.newDraft(true)))) return;
        this.error = '';
        this.historyError = '';
        this.closed = false;
        this.historical = false;
        this.conflict = false;
        this.remote = null;
        this.localRecovery = null;
        this.events = [];
        this.historyLoaded = false;
        this.selected = null;
        this.definition = {
            language: 'loan-ast-v1',
            purpose: 'total-loan',
            result: { type: 'decimal', unit: 'scalar' },
            expression: literal(),
        };
        this.output = null;
        this.message = '';
        this.edits?.saved();
    }
    open(v: FormulaVersion, confirmed = false) {
        if (this.busy || this.pending || (!confirmed && !allowEditLeave(this.edits, () => this.open(v, true)))) return;
        this.busy = true;
        this.client.read(v.id).subscribe({
            next: (r) => {
                if (this.destroyed) return;
                this.error = '';
                this.historyError = '';
                this.closed = false;
                this.historical = false;
                this.conflict = false;
                this.remote = null;
                this.localRecovery = null;
                this.events = [];
                this.historyLoaded = false;
                this.comparisonBefore = null;
                this.selected = r;
                this.setUrl(r);
                this.definition = JSON.parse(JSON.stringify(r.definition));
                this.output = null;
                this.message = 'نسخه دریافت شد؛ داده ذخیره‌شده مبنای بررسی است.';
                this.edits?.saved();
                this.busy = false;
            },
            error: () => {
                this.busy = false;
                this.error = 'نسخه قابل دریافت نیست؛ ورودی محلی محفوظ است.';
            },
        });
    }
    save() {
        if (this.readOnly || this.conflict || this.historyLoading) {
            this.error = 'نسخه تاریخی یا متعارض قابل ذخیره نیست؛ ابتدا وضعیت را بررسی کنید.';
            return;
        }
        if (this.localIssues.length) {
            this.error = 'بخش‌های ناقص عبارت را پیش از ذخیره اصلاح کنید.';
            return;
        }
        this.command(this.selected ? 'edit' : 'create', {
            definition: JSON.parse(JSON.stringify(this.definition)),
            ...(this.selected ? { expectedRevision: this.selected.revision } : {}),
        });
    }
    run(action: string) {
        if (!this.selected || this.readOnly || this.conflict) return;
        if (!this.savedDefinitionMatches) {
            this.error = 'ابتدا تغییرات را ذخیره کنید؛ بررسی فقط روی نسخه ذخیره‌شده انجام می‌شود.';
            return;
        }
        const body: Record<string, unknown> = { expectedRevision: this.selected.revision };
        if (action === 'preview') {
            if (this.simulationIssues.length) {
                this.error = 'ورودی‌های مصنوعی موردنیاز را کامل کنید؛ مقدار خالی صفر نیست.';
                return;
            }
            Object.assign(body, this.previewBody());
        }
        if (action === 'compare') {
            const c = this.items.find((v) => v.id === this.comparisonId);
            if (!c) return;
            body['comparison'] = { id: c.id, revision: c.revision };
        }
        this.command(action, body);
    }
    command(action: string, body: Record<string, unknown>) {
        if (this.pending || this.busy) return;
        this.pending = { action, id: this.selected?.id ?? null, key: crypto.randomUUID(), body };
        this.retry();
    }
    retry() {
        if (!this.pending || this.busy) return;
        this.busy = true;
        this.error = '';
        const command = this.pending;
        this.client.execute(command).subscribe({
            next: (r) => {
                this.output = r;
                if (command.action === 'preview') this.previewSignature = JSON.stringify(command.body);
                this.message = 'نتیجه ثبت شد؛ فعال‌سازی مالی انجام نشده است.';
                if (r.id && r.definition) {
                    this.selected = r;
                    this.setUrl(r);
                    this.definition = JSON.parse(JSON.stringify(r.definition));
                    this.conflict = false;
                    this.edits?.saved();
                    this.items = [r, ...this.items.filter((x) => x.id !== r.id)];
                }
                this.pending = null;
                this.busy = false;
                if (command.action === 'create' || command.action === 'edit') {
                    this.message = 'فرمول با موفقیت ذخیره شد.';
                    this.closed = true;
                    this.setUrl(null);
                }
                this.load();
            },
            error: (e) => {
                this.busy = false;
                if (e.status === 409) this.conflict = true;
                const code = e.error?.code ?? e.error?.message;
                this.error =
                    e.status === 409
                        ? 'تعارض نسخه یا شناسه عملیات؛ ورودی محلی محفوظ است. نسخه را بدون بازنویسی خودکار بررسی کنید.'
                        : typeof code === 'string'
                          ? this.diagnostic(code)
                          : 'عملیات ناموفق یا نتیجه نامشخص؛ شناسه را پیگیری کنید.';
                if (e.status >= 400 && e.status < 500) this.pending = null;
            },
        });
    }
    get recoveredVersion(): FormulaVersion | null {
        const r: any = this.recovered;
        return r?.id && r?.definition ? r : null;
    }
    recover() {
        if (this.busy || !this.recoveryKey) return;
        this.busy = true;
        this.client.recover(this.recoveryKey).subscribe({
            next: (r) => {
                if (this.destroyed) return;
                this.output = r;
                this.recovered = r;
                this.error = '';
                this.busy = false;
                if (this.pending?.key === this.recoveryKey) this.pending = null;
                this.message = 'نتیجه قبلی خوانده شد؛ ورودی محلی جایگزین نشده است.';
            },
            error: () => {
                this.busy = false;
                this.error = 'نتیجه قابل بازیابی نیست؛ عدم ثبت اثبات نمی‌شود.';
            },
        });
    }
    history() {
        if (!this.selected || this.historyLoading) return;
        const id = this.selected.id;
        this.historyLoading = true;
        this.historyError = '';
        this.client.history(id).subscribe({
            next: (r) => {
                this.historyLoading = false;
                if (this.destroyed || this.selected?.id !== id) return;
                this.events = r;
                this.historyLoaded = true;
                this.output = r;
            },
            error: () => {
                this.historyLoading = false;
                this.historyError = 'تاریخچه قابل دریافت نیست؛ ورودی فعلی محفوظ است.';
            },
        });
    }
}

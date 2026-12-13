import { LoanAdministrationNavComponent } from '../../shared/loan-administration-nav.component';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { IFormStructure } from '../../components/dynamic-filter/form.type';
import { ButtonModule } from 'primeng/button';
import { DynamicTableModule } from '../../components/table/dynamic-table.module';
import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, ViewChild, Optional } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { CatalogClient, CatalogRecord } from '../loan-catalog/catalog.client';
import { PolicyClient, PolicyVersion, PolicyField, PolicyCommand } from './policy.client';
import { PolicyReviewClient, ReviewCommand, ReviewResult, PolicyFinding } from './policy-review.client';
import { PolicyFormulaPickerComponent } from '../versioned-formulas/policy-formula-picker.component';
import { EditBoundaryDirective, allowEditLeave } from '../../foundation/ui/unsaved-changes';
import { JalaliDateInputComponent } from '../../foundation/ui/jalali-date-input.component';
import { PersianTimestampPipe, jalaliDateOnly } from '../../foundation/ui/persian-presentation';
import {
    POLICY_UI_CATALOG,
    PolicyValueComponent,
    policyNode,
    nodeIssues,
    emptyPolicyValue,
} from './policy-value.component';
export interface FieldEditor {
    field: PolicyField;
    raw: string;
    unit: string;
}
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));
export function policyDiff(before: Record<string, unknown>, after: Record<string, unknown>) {
    const same = (a: any, b: any): boolean => {
        if (a === b) return true;
        if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b))
            return false;
        const ak = Object.keys(a).sort(),
            bk = Object.keys(b).sort();
        return JSON.stringify(ak) === JSON.stringify(bk) && ak.every((k) => same(a[k], b[k]));
    };
    return [...new Set([...Object.keys(before), ...Object.keys(after)])]
        .filter((k) => !same(before[k], after[k]))
        .map((key) => ({
            key,
            before: before[key],
            after: after[key],
            kind: !(key in before) ? 'افزوده' : !(key in after) ? 'کنار گذاشته‌شده از این پیش‌نویس' : 'تغییرکرده',
        }));
}
@Component({
    standalone: true,
    imports: [
        LoanAdministrationNavComponent,
        ReferenceUiModule,
        ButtonModule,
        DynamicTableModule,
        CommonModule,
        FormsModule,
        HttpClientModule,
        RouterModule,
        PageFrameComponent,
        PolicyFormulaPickerComponent,
        EditBoundaryDirective,
        JalaliDateInputComponent,
        PersianTimestampPipe,
        PolicyValueComponent,
    ],
    templateUrl: './policy.component.html',
    styleUrls: [
        '../../foundation/ui/application-workspace.scss',
        '../../foundation/ui/admin-workspace.scss',
        './policy-editor.scss',
    ],
})
export class PolicyComponent implements OnInit, OnDestroy {
    versionFilters: IFormStructure[] = [
        {type: 'dropdown', name: 'loanTypeId', label: 'نوع وام', column: '12', selectOptions: []},
    ];
    filterPolicyVersions(value: Record<string, any>) {
        if (this.busy) return;
        this.loanTypeId = value.loanTypeId ?? '';
        this.filterVersions();
    }
    get findingChoices() {
        return [
            {value:'ERROR',label:`خطای ورودی و ترکیب (${this.findingCount('ERROR')})`},
            {value:'WARNING',label:`نیازمند بازبینی (${this.findingCount('WARNING')})`},
            {value:'APPROVAL_REQUIRED',label:`تصمیم بانکی لازم است (${this.findingCount('APPROVAL_REQUIRED')})`},
            {value:'EXTERNAL_DEPENDENCY',label:`شاهد یا اتصال بیرونی (${this.findingCount('EXTERNAL_DEPENDENCY')})`},
            {value:'',label:'همه دسته‌ها'},
        ];
    }
    get comparisonChoices() {
        return [{value:'',label:'انتخاب نسخه'},...this.comparableVersions.map(v=>({value:v.id,
            label:`نسخه ${v.version} · ${this.date(v.effectiveFrom)} تا ${this.date(v.effectiveTo)}`}))];
    }
    @ViewChild(EditBoundaryDirective) edits?: EditBoundaryDirective;
    items: PolicyVersion[] = [];
    types: CatalogRecord[] = [];
    fields: PolicyField[] = [];
    editors: FieldEditor[] = [];
    history: any[] = [];
    loanTypeId = '';
    typeSearch = '';
    fieldKey = '';
    effectiveFrom = '';
    effectiveTo = '';
    offset = 0;
    hasMore = false;
    loaded = false;
    loading = false;
    editing = false;
    copying = false;
    error = '';
    success = '';
    selected: PolicyVersion | null = null;
    pending: PolicyCommand | null = null;
    sections = [
        { id: 'general', label: 'مشخصات و تاریخ اعتبار' },
        ...POLICY_UI_CATALOG.sections,
        { id: 'validation', label: 'اعتبارسنجی و موانع' },
        { id: 'comparison', label: 'مقایسه و تاریخچه' },
    ];
    section = 'general';
    parameterSearch = '';
    conflict = false;
    remote: PolicyVersion | null = null;
    comparison: PolicyVersion | null = null;
    comparisonId = '';
    evaluationDate = '';
    review: ReviewResult | null = null;
    reviewPending: ReviewCommand | null = null;
    reviewLoading = false;
    serverIssue: PolicyFinding | null = null;
    metadataError = '';
    group: CatalogRecord | null = null;
    historyLoading = false;
    private subscriptions = new Subscription();
    private typeLookup?: Subscription;
    private groupLookup?: Subscription;
    typeLookupBusy = false;
    typeLookupError = '';
    private destroyed = false;
    private resumeId = '';
    node = policyNode;
    nodeIssues = nodeIssues;
    date = jalaliDateOnly;
    get busy() {
        return this.loading || !!this.pending || this.reviewLoading || !!this.reviewPending;
    }
    get readonly() {
        return !!this.selected && this.selected.lifecycle !== 'draft' && !this.copying;
    }
    get dirty() {
        return !!this.edits?.dirty;
    }
    meta(f: PolicyField | string) {
        return POLICY_UI_CATALOG.fields.find((m) => m.key === (typeof f === 'string' ? f : f.key));
    }
    get currentSection() {
        return this.sections.find((s) => s.id === this.section)!;
    }
    get sectionFields() {
        return this.fields.filter((f) => this.meta(f)?.section === this.section);
    }
    get searchResults() {
        return this.parameterSearch
            ? this.fields.filter((f) => (f.label + ' ' + this.meta(f)?.businessMeaning).includes(this.parameterSearch))
            : [];
    }
    editor(key: string) {
        return this.editors.find((e) => e.field.key === key);
    }
    count(section: string) {
        const fields = this.fields.filter((f) => this.meta(f)?.section === section);
        return `${fields.filter((f) => !!this.editor(f.key)).length} از ${fields.length} تعریف‌شده`;
    }
    get activeType() {
        return this.types.find((t) => t.id === (this.selected?.loanTypeId ?? this.loanTypeId));
    }
    typeTitle(id: string) {
        return this.types.find((t) => t.id === id)?.title ?? 'عنوان نوع وام در نتایج فعلی در دسترس نیست';
    }
    get comparableVersions() {
        return this.items.filter((v) => v.loanTypeId === this.selected?.loanTypeId);
    }
    setFormula(e: FieldEditor, reference: string) {
        if (this.busy || this.readonly || this.conflict) return;
        e.raw = reference;
        this.edits?.mark('policy-fields');
        this.review = null;
    }
    get comparisonChanges() {
        return this.selected && this.comparison
            ? policyDiff(this.comparison.configuration, this.selected.configuration)
            : [];
    }
    get conflictChanges() {
        return this.selected && this.remote ? policyDiff(this.selected.configuration, this.remote.configuration) : [];
    }
    reconciliation: ReturnType<typeof policyDiff> = [];
    reconciliationRange: { from: string; to: string } | null = null;
    historyTargetId = '';
    get localChanges() {
        return this.selected
            ? policyDiff(
                  this.selected.configuration,
                  Object.fromEntries(this.editors.map((e) => [e.field.key, this.value(e)])),
              )
            : [];
    }
    get lastRecordedAt() {
        return this.historyTargetId === this.selected?.id ? this.history.at(-1)?.recordedAt : null;
    }
    findingKey(parameter: string) {
        return parameter.replace(/^configuration\./, '').split(/[.\[]/)[0];
    }
    applyPrevious(change: ReturnType<typeof policyDiff>[number]) {
        if (this.busy || this.conflict || this.readonly) return;
        const field = this.fields.find((f) => f.key === change.key);
        if (!field) return;
        const current = this.editor(change.key);
        if (change.after === undefined) {
            if (current) this.removeField(current);
        } else if (current) this.update(current, clone(change.after));
        else {
            this.editors.push(this.toEditor(field, clone(change.after)));
            this.edits?.mark('policy-fields');
        }
    }
    get findings(): PolicyFinding[] {
        return [
            ...(this.serverIssue ? [this.serverIssue] : []),
            ...(this.review?.findings ?? this.review?.validation?.findings ?? []),
        ];
    }
    findingFilter = 'ERROR';
    recoveryKey = '';
    recovered: PolicyVersion | null = null;
    recoverPrevious() {
        if (this.busy || !this.recoveryKey) return;
        this.loading = true;
        this.subscriptions.add(
            this.client.recover(this.recoveryKey).subscribe({
                next: (r) => {
                    this.recovered = r;
                    this.loading = false;
                    this.success = 'نتیجه ذخیره قبلی بازیابی شد؛ ورودی محلی فعلی تغییری نکرد.';
                },
                error: (e) => {
                    this.loading = false;
                    this.error = this.explain(e);
                },
            }),
        );
    }
    get filteredFindings() {
        return this.findings.filter((f) => !this.findingFilter || f.severity === this.findingFilter);
    }
    findingCount(severity: string) {
        return this.findings.filter((f) => f.severity === severity).length;
    }
    validDate(value: string) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number(value.slice(0, 4)) < 1) return false;
        const d = new Date(value + 'T00:00:00Z');
        return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value;
    }
    get localIssues() {
        const issues: { parameter: string; message: string }[] = [];
        if (
            !this.validDate(this.effectiveFrom) ||
            !this.validDate(this.effectiveTo) ||
            this.effectiveFrom > this.effectiveTo
        )
            issues.push({ parameter: 'effectiveRange', message: 'تاریخ شروع و پایان معتبر و مرتب لازم است.' });
        for (const e of this.editors) {
            try {
                if (nodeIssues(policyNode(e.field.shape), this.value(e)).length)
                    issues.push({
                        parameter: e.field.key,
                        message: 'مقدار تعریف‌شده ناقص یا از نظر ساختار نامعتبر است.',
                    });
            } catch {
                issues.push({
                    parameter: e.field.key,
                    message: 'مقدار موجود قابل خواندن نیست؛ بدون اصلاح ذخیره نمی‌شود.',
                });
            }
        }
        return issues;
    }
    constructor(
        private client: PolicyClient,
        private catalog: CatalogClient,
        private reviews: PolicyReviewClient,
        @Optional() private route: ActivatedRoute,
        @Optional() private router: Router,
    ) {}
    ngOnInit() {
        this.loanTypeId = this.route?.snapshot?.queryParamMap?.get('loanTypeId') ?? '';
        this.resumeId = this.route?.snapshot?.queryParamMap?.get('version') ?? '';
        this.subscriptions.add(
            this.client.fields().subscribe({
                next: (r) => {
                    this.fields = r.fields;
                    if (r.fields.some((f) => !this.meta(f) || this.meta(f)!.shape !== f.shape))
                        this.metadataError = 'فهرست پارامترهای سرور با این نسخه فرم سازگار نیست؛ ذخیره متوقف است.';
                    this.resume();
                },
                error: (e) => {
                    this.metadataError = 'فهرست پارامترها دریافت نشد؛ دسترسی یا اتصال را بررسی کنید.';
                    this.error = this.explain(e);
                },
            }),
        );
        this.loadTypes();
        this.load(0);
    }
    private resume() {
        if (this.resumeId && this.fields.length && this.loaded && !this.loading) {
            const id = this.resumeId;
            this.resumeId = '';
            this.open({ id } as PolicyVersion);
        }
    }
    private location(id: string | null) {
        if (this.route && this.router)
            void this.router.navigate([], {
                relativeTo: this.route,
                queryParams: { loanTypeId: this.loanTypeId || null, version: id },
                queryParamsHandling: 'merge',
                replaceUrl: true,
            });
    }
    ngOnDestroy() {
        this.destroyed = true;
        this.subscriptions.unsubscribe();
    }
    private explain(e: HttpErrorResponse) {
        return apiErrorMessages(e)
            .map((x) => x.message)
            .join(' ');
    }
    loadTypes() {
        this.typeLookup?.unsubscribe();
        this.typeLookupBusy = true;
        this.typeLookupError = '';
        const search = this.typeSearch.trim();
        this.typeLookup = this.catalog.list('types', {limit: '100', ...(search ? {search} : {})}).subscribe({
            next: page => {
                this.types = page.items;
                this.versionFilters = [{
                    ...this.versionFilters[0],
                    defaultValue: this.loanTypeId || undefined,
                    selectOptions: page.items.map(t => ({label: t.title + ' · ' + t.code, value: t.id})),
                }];
                this.typeLookupBusy = false;
                this.loadGroup();
            },
            error: error => {
                this.typeLookupBusy = false;
                this.typeLookupError = this.explain(error);
            },
        });
        this.subscriptions.add(this.typeLookup);
    }
    private loadGroup() {
        this.groupLookup?.unsubscribe();
        this.group = null;
        const id = this.activeType?.groupId;
        if (!id) return;
        this.groupLookup = this.catalog.read('groups', id).subscribe({
            next: record => this.group = record,
            error: error => this.typeLookupError = this.explain(error),
        });
        this.subscriptions.add(this.groupLookup);
    }
    load(offset: number) {
        if (this.pending) return;
        this.loading = true;
        this.error = '';
        this.offset = Math.max(0, offset);
        this.subscriptions.add(
            this.client.list(this.loanTypeId, this.offset).subscribe({
                next: (r) => {
                    this.items = r.items;
                    this.hasMore = r.hasMore;
                    this.loaded = true;
                    this.loading = false;
                    this.resume();
                },
                error: (e) => {
                    this.items = [];
                    this.error = this.explain(e);
                    this.loading = false;
                },
            }),
        );
    }
    filterVersions() {
        if (!allowEditLeave(this.edits, () => this.filterVersions())) return;
        this.editing = false;
        this.selected = null;
        this.load(0);
        this.loadGroup();
    }
    newDraft() {
        if (this.busy || !this.loanTypeId || !allowEditLeave(this.edits, () => this.newDraft())) return;
        this.selected = null;
        this.editors = [];
        this.effectiveFrom = '';
        this.effectiveTo = '';
        this.copying = false;
        this.editing = true;
        this.history = [];
        this.error = '';
        this.success = '';
        this.conflict = false;
        this.remote = null;
        this.review = null;
        this.reconciliation = [];
        this.reconciliationRange = null;
        this.location(null);
        this.section = 'general';
        this.focus('policy-editor-heading');
    }
    open(v: PolicyVersion, copy = false) {
        if (this.busy || !this.fields.length || !allowEditLeave(this.edits, () => this.open(v, copy))) return;
        this.loading = true;
        this.subscriptions.add(
            this.client.read(v.id).subscribe({
                next: (r) => {
                    this.hydrate(r, copy);
                    this.loading = false;
                    this.location(copy ? null : r.id);
                    this.focus('policy-editor-heading');
                },
                error: (e) => {
                    this.error = this.explain(e);
                    this.loading = false;
                },
            }),
        );
    }
    private hydrate(r: PolicyVersion, copy = false) {
        this.selected = r;
        this.loanTypeId = r.loanTypeId;
        this.copying = copy;
        this.effectiveFrom = r.effectiveFrom;
        this.effectiveTo = r.effectiveTo;
        this.editors = Object.entries(r.configuration).map(([key, value]) => {
            const field = this.fields.find((f) => f.key === key);
            if (!field) {
                this.metadataError = 'پارامتر ناشناخته در نسخه وجود دارد؛ مقدار حفظ شده و ذخیره مسدود است.';
                return {
                    field: { key, label: 'پارامتر با تعریف ناموجود', line: 0, shape: 'unknown' },
                    raw: JSON.stringify(value),
                    unit: '',
                };
            }
            return this.toEditor(field, value);
        });
        this.editing = true;
        this.error = '';
        this.success = '';
        this.conflict = false;
        this.remote = null;
        this.review = null;
        this.serverIssue = null;
        this.section = 'general';
        this.comparison = null;
        this.reconciliation = [];
        this.reconciliationRange = null;
        this.history = [];
        this.historyTargetId = '';
        this.loadGroup();
    }
    private toEditor(field: PolicyField, value: any): FieldEditor {
        return {
            field,
            raw:
                field.shape === 'decimal' && value !== null
                    ? String(value.value)
                    : field.shape === 'text' || field.shape.includes('|')
                      ? value
                      : JSON.stringify(value),
            unit: field.shape === 'decimal' && value !== null ? value.unit : '',
        };
    }
    value(e: FieldEditor): any {
        if (e.raw === null) return null;
        return e.field.shape === 'decimal'
            ? e.raw === 'null' && e.unit === ''
                ? null
                : { value: e.raw, unit: e.unit }
            : e.field.shape === 'text' || e.field.shape.includes('|')
              ? e.raw
              : JSON.parse(e.raw);
    }
    update(e: FieldEditor, value: any) {
        const next = this.toEditor(e.field, value);
        e.raw = next.raw;
        e.unit = next.unit;
        this.edits?.mark('policy-fields');
        this.review = null;
        this.serverIssue = null;
    }
    help(f: PolicyField) {
        return this.meta(f)?.businessMeaning ?? 'عنوان این پارامتر نیازمند بازبینی مرجع کسب‌وکار است.';
    }
    addField(key = this.fieldKey) {
        const field = this.fields.find((f) => f.key === key);
        if (!field || this.editor(key) || this.readonly || this.busy) return;
        this.editors.push(this.toEditor(field, emptyPolicyValue(policyNode(field.shape))));
        this.edits?.mark('policy-fields');
        this.review = null;
    }
    removeField(e: FieldEditor) {
        if (this.readonly || this.busy) return;
        if (window.confirm('پارامتر از این پیش‌نویس کنار گذاشته شود؟ مقادیر نسخه‌های قبلی و تاریخچه حذف نمی‌شوند.')) {
            this.editors = this.editors.filter((x) => x !== e);
            this.edits?.mark('policy-fields');
            this.review = null;
        }
    }
    gotoField(parameter: string) {
        const key = parameter.replace(/^configuration\./, '').split(/[.\[]/)[0];
        this.parameterSearch = '';
        this.section = this.meta(key)?.section ?? (key === 'effectiveRange' ? 'general' : 'validation');
        this.focus(this.meta(key) ? 'policy-field-' + key : 'policy-section-heading');
    }
    changeSection(id: string) {
        this.section = id;
        this.focus('policy-section-heading');
    }
    private focus(id: string) {
        setTimeout(() => {
            if (!this.destroyed) document.getElementById(id)?.focus();
        }, 0);
    }
    close() {
        if (this.busy || !allowEditLeave(this.edits, () => this.close())) return;
        this.editing = false;
        this.selected = null;
        this.location(null);
    }
    save(valid: boolean) {
        if (this.busy || this.conflict || this.readonly || this.metadataError) return;
        if (!valid || !this.loanTypeId) {
            this.error = 'نوع وام، تاریخ‌ها و مقدار پارامترها را بررسی کنید.';
            return;
        }
        try {
            if (this.localIssues.length) {
                this.section = 'validation';
                this.error = 'ورودی‌های مشخص‌شده را بررسی و اصلاح کنید.';
                return;
            }
            const configuration = this.copying
                ? clone(this.selected!.configuration)
                : Object.fromEntries(this.editors.map((e) => [e.field.key, this.value(e)]));
            const action = this.copying ? 'copy' : this.selected ? 'edit' : 'create';
            const body = {
                effectiveFrom: this.effectiveFrom,
                effectiveTo: this.effectiveTo,
                configuration,
                ...(action === 'edit'
                    ? { expectedRevision: this.selected!.revision }
                    : { loanTypeId: this.loanTypeId }),
            };
            this.pending = { action, id: this.selected?.id ?? null, key: crypto.randomUUID(), body: clone(body) };
            this.sendPending();
        } catch {
            this.error = 'ساختار مقدار معتبر نیست؛ ورودی محلی حفظ شده است.';
        }
    }
    sendPending() {
        if (!this.pending || this.loading) return;
        this.loading = true;
        this.error = '';
        this.subscriptions.add(
            this.client.write(this.pending).subscribe({ next: (r) => this.completed(r), error: (e) => this.failed(e) }),
        );
    }
    recover() {
        if (!this.pending || this.loading) return;
        this.loading = true;
        this.subscriptions.add(
            this.client.recover(this.pending.key).subscribe({
                next: (r) => this.completed(r, true),
                error: (e) => {
                    this.error = this.explain(e);
                    this.loading = false;
                },
            }),
        );
    }
    private completed(r: PolicyVersion, recovered = false) {
        this.pending = null;
        this.loading = false;
        this.editing = false;
        this.selected = r;
        this.edits?.saved();
        this.location(r.id);
        this.success = recovered
            ? 'نتیجه ذخیره قبلی بازیابی شد؛ انتشار و اجرای مالی مجاز نیست.'
            : 'پیش‌نویس ذخیره شد؛ انتشار و اجرای مالی مجاز نیست.';
        this.load(0);
    }
    private failed(e: HttpErrorResponse) {
        this.loading = false;
        this.error = this.explain(e);
        if (e.status >= 400 && e.status < 500) {
            this.pending = null;
            if (e.status === 409) {
                this.conflict = true;
                this.error += ' نسخه روی دستگاه دیگر یا شرایط مرجع تغییر کرده است؛ ورودی محلی حفظ شد.';
            }
            const parameter = e.error?.path;
            if (parameter) {
                this.serverIssue = {
                    parameter,
                    severity: 'ERROR',
                    code: e.error?.code ?? 'SERVER_VALIDATION',
                    requirement: '',
                    sourceLine: 0,
                    message: 'ساختار یا ترکیب این پارامتر در سرور پذیرفته نشد.',
                };
                this.section = 'validation';
            }
        }
    }
    inspectConflict() {
        if (!this.selected || this.busy) return;
        this.loading = true;
        this.subscriptions.add(
            this.client.read(this.selected.id).subscribe({
                next: (r) => {
                    this.remote = r;
                    this.loading = false;
                },
                error: (e) => {
                    this.error = this.explain(e);
                    this.loading = false;
                },
            }),
        );
    }
    reloadRemote() {
        if (!this.remote || !allowEditLeave(this.edits, () => this.reloadRemote())) return;
        const local = clone(this.localChanges),
            range = { from: this.effectiveFrom, to: this.effectiveTo };
        this.hydrate(this.remote);
        this.reconciliation = local;
        this.reconciliationRange = range;
        this.edits?.saved();
    }
    showHistory(v: PolicyVersion) {
        if (this.busy) return;
        this.historyLoading = true;
        this.subscriptions.add(
            this.client.history(v.id).subscribe({
                next: (r) => {
                    this.history = r;
                    this.historyTargetId = v.id;
                    this.historyLoading = false;
                    if (this.editing) this.section = 'comparison';
                },
                error: (e) => {
                    this.error = this.explain(e);
                    this.historyLoading = false;
                },
            }),
        );
    }
    historyChanges(h: any) {
        return policyDiff(h.before?.configuration ?? {}, h.after?.configuration ?? {});
    }
    compare() {
        if (!this.comparisonId || !this.selected || this.busy) return;
        this.loading = true;
        this.subscriptions.add(
            this.client.read(this.comparisonId).subscribe({
                next: (r) => {
                    this.loading = false;
                    if (r.loanTypeId !== this.selected?.loanTypeId) {
                        this.error = 'فقط نسخه‌های همین نوع وام قابل مقایسه‌اند.';
                        return;
                    }
                    this.comparison = r;
                },
                error: (e) => {
                    this.error = this.explain(e);
                    this.loading = false;
                },
            }),
        );
    }
    display(value: any): string {
        if (value === undefined) return 'تعریف نشده (پارامتر وجود ندارد)';
        if (value === null) return 'NULL صریح؛ معادل نبود پارامتر نیست';
        if (typeof value === 'boolean') return value ? 'بله' : 'خیر';
        if (typeof value !== 'object') return String(value);
        if (Array.isArray(value))
            return value.length ? value.map((v, i) => `ردیف ${i + 1}: ${this.display(v)}`).join('؛ ') : 'فهرست خالی';
        const labels: Record<string, string> = {
            value: 'مقدار',
            unit: 'واحد',
            id: 'مرجع',
            revision: 'بازنگری',
            required: 'الزام مدرک',
            documentTypeRef: 'مرجع مدرک',
            month: 'ماه',
            deductOverdue: 'کسر معوق',
            from: 'از',
            to: 'تا',
            rate: 'نرخ',
            amountUnit: 'واحد مبلغ',
            rateUnit: 'واحد نرخ',
            count: 'تعداد',
            ageFrom: 'سن از',
            ageTo: 'سن تا',
            serviceFrom: 'سنوات از',
            serviceTo: 'سنوات تا',
            subjectRef: 'مرجع گروه جنسیت',
            maximumAge: 'سقف سن',
            maximumServiceYears: 'سقف سنوات',
            months: 'مدت؛ ماه',
            durationFormula: 'نسخه فرمول مدت',
            growthRate: 'نرخ رشد',
            formulas: 'فرمول اجزاء',
            purpose: 'کاربرد فرمول',
            reference: 'نسخه مرجع',
            purposeRef: 'مرجع کاربرد حسابداری',
            accountRef: 'مرجع سرفصل',
            component: 'جزء قسط',
            yearRef: 'مرجع سال',
        };
        return Object.entries(value)
            .map(([k, v]) => `${labels[k] ?? k}: ${this.display(v)}`)
            .join(' · ');
    }
    displayParameter(key: string, value: any): string {
        const field = this.meta(key);
        if (!field || value === undefined || value === null) return this.display(value);
        const render = (node: ReturnType<typeof policyNode>, v: any): string => {
            if (v === undefined || v === null) return this.display(v);
            if (node.kind === 'choice')
                return node.choices?.find((c) => c.value === v)?.label ?? 'مقدار نیازمند تطبیق با تعریف سرور';
            if (node.kind === 'array' && Array.isArray(v))
                return v.length
                    ? v.map((row, i) => `ردیف ${i + 1}: ${render(node.item!, row)}`).join('؛ ')
                    : 'فهرست خالی';
            if (node.kind === 'object' && typeof v === 'object')
                return Object.entries(v)
                    .map(
                        ([k, item]) =>
                            `${node.fields?.[k]?.label ?? 'مرجع تعریف‌شده'}: ${node.fields?.[k] ? render(node.fields[k], item) : this.display(item)}`,
                    )
                    .join(' · ');
            return this.display(v);
        };
        return render(policyNode(field.shape), value);
    }
    validate() {
        if (!this.selected || this.busy) return;
        if (this.dirty) {
            this.error = 'ابتدا تغییرات را ذخیره کنید؛ بررسی به نسخه ذخیره‌شده تعلق می‌گیرد.';
            return;
        }
        if (!this.validDate(this.evaluationDate)) {
            this.error = 'تاریخ ارزیابی صریح و معتبر لازم است.';
            return;
        }
        this.reviewPending = {
            id: this.selected.id,
            kind: 'validate',
            key: crypto.randomUUID(),
            body: { expectedRevision: this.selected.revision, evaluationDate: this.evaluationDate },
        };
        this.sendReview();
    }
    sendReview() {
        if (!this.reviewPending || this.reviewLoading) return;
        this.reviewLoading = true;
        this.subscriptions.add(
            this.reviews.execute(this.reviewPending).subscribe({
                next: (r) => this.reviewDone(r),
                error: (e) => {
                    this.reviewLoading = false;
                    this.error = this.explain(e);
                    if (e.status >= 400 && e.status < 500) {
                        this.reviewPending = null;
                        if (e.status === 409) this.conflict = true;
                    }
                },
            }),
        );
    }
    recoverReview() {
        if (!this.reviewPending || this.reviewLoading) return;
        this.reviewLoading = true;
        this.subscriptions.add(
            this.reviews.recover(this.reviewPending.key).subscribe({
                next: (r) => this.reviewDone(r),
                error: (e) => {
                    this.reviewLoading = false;
                    this.error = this.explain(e);
                },
            }),
        );
    }
    private reviewDone(r: ReviewResult) {
        this.review = r;
        this.reviewPending = null;
        this.reviewLoading = false;
        this.section = 'validation';
        this.findingFilter = this.findings.some((f) => f.severity === 'ERROR')
            ? 'ERROR'
            : this.findings.some((f) => f.severity === 'APPROVAL_REQUIRED')
              ? 'APPROVAL_REQUIRED'
              : '';
    }
    severity(s: string) {
        return (
            (
                {
                    ERROR: 'ورودی یا ترکیب نامعتبر',
                    WARNING: 'نیازمند بازبینی',
                    APPROVAL_REQUIRED: 'تصمیم مرجع بانکی لازم است',
                    EXTERNAL_DEPENDENCY: 'شاهد یا اتصال بیرونی موجود نیست',
                } as Record<string, string>
            )[s] ?? 'نیازمند بررسی'
        );
    }
}

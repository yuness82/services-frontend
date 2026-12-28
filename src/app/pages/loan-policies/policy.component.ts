import { LoanAdministrationNavComponent } from '../../shared/loan-administration-nav.component';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { IFormStructure } from '../../components/dynamic-filter/form.type';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DynamicTableModule } from '../../components/table/dynamic-table.module';
import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, ViewChild, Optional } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { TreeNode } from 'primeng/api';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { UserService } from '@/@services/user.service';
import { environment } from '../../../environments/environment';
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
    PURPOSE_LABELS,
    PolicyValueComponent,
    formatDecimalInput,
    numberToPersianWords,
    parseDecimalInput,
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
        DialogModule,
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
        {type: 'dropdown', name: 'loanTypeId', label: 'نوع وام', column: '5', selectOptions: []},
    ];
    filterPolicyVersions(value: Record<string, any>) {
        if (this.busy) return;
        this.loanTypeId = value.loanTypeId ?? '';
        this.filterVersions();
    }
    onFilterValueChange(value: Record<string, any>) {
        const nextLoanTypeId = value?.loanTypeId ?? '';
        if (nextLoanTypeId === this.loanTypeId) return;
        this.loanTypeId = nextLoanTypeId;
        if (!this.busy) {
            this.filterVersions();
        }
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
            label:`نسخه ${v.version} · ${this.date(v.effectiveFrom)}`}))];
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
    offset = 0;
    limit = 10;
    total = 0;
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
        ...POLICY_UI_CATALOG.sections
            .filter((s) => s.id !== 'formulas')
            .flatMap((s) =>
                s.id === 'repayment' ? [s, { id: 'installment-periods', label: 'تقسیط و دوره‌ها' }] : [s],
            ),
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
        return this.fields.filter(
            (f) =>
                this.meta(f)?.section === this.section &&
                f.key !== 'fixedAmount' &&
                f.key !== 'amountFormula' &&
                f.key !== 'transactionMaximum' &&
                f.key !== 'fixedMonths' &&
                f.key !== 'durationFormula' &&
                f.key !== 'installmentMode' &&
                f.key !== 'periods' &&
                f.key !== 'insuranceAmount' &&
                f.key !== 'insuranceRate' &&
                f.key !== 'insuranceFormula' &&
                f.key !== 'insuranceMonths' &&
                f.key !== 'allocationPriority' &&
                f.key !== 'accountingMappings' &&
                f.key !== 'formulaReferences',
        );
    }
    fieldLabel(f: PolicyField): string {
        return this.meta(f)?.label || f.label;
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
    reconciliationRange: { from: string } | null = null;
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
        if (!this.validDate(this.effectiveFrom))
            issues.push({ parameter: 'effectiveRange', message: 'تاریخ ایجاد معتبر لازم است.' });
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
        @Optional() private http?: HttpClient,
        @Optional() private baseInfoItems?: BaseInfoItemService,
        @Optional() private oauthUserService?: UserService,
    ) {}
    transactionTypeOptions: { label: string; value: string }[] = [{ label: 'تعریف نشده', value: '__unset__' }];
    dynamicFieldChoices: Record<string, { value: string; label: string }[]> = {};
    private loadTransactionTypes() {
        if (!this.http || !this.baseInfoItems) return;
        const base = environment.apiUrl.replace(/\/$/, '');
        this.subscriptions.add(
            this.http.get<any>(`${base}/base-info/get-all`, { params: { limit: '0' } }).subscribe({
                next: (res) => {
                    const tables: any[] = res?.data ?? [];
                    const norm = (s: string) => (s ?? '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').trim();
                    const titleOf = (t: any) => norm(t?.name ?? t?.tableName ?? '');
                    const txMatch =
                        tables.find((t) => titleOf(t).includes('نوع مورد معامله')) ??
                        tables.find((t) => titleOf(t).includes('مورد معامله')) ??
                        tables.find((t) => titleOf(t).includes('معامله'));
                    if (txMatch?.id) {
                        this.baseInfoItems!.getAllBaseItemByBaseInfoId(Number(txMatch.id)).subscribe({
                            next: (items: any) => {
                                const list = Array.isArray(items) ? items : [];
                                this.transactionTypeOptions = [
                                    { label: 'تعریف نشده', value: '__unset__' },
                                    ...list.map((i: any) => ({
                                        label: i.name || i.itemName || String(i.id),
                                        value: String(i.id),
                                    })),
                                ];
                            },
                        });
                    }
                    const genderMatch =
                        tables.find((t) => titleOf(t) === 'جنسیت') ??
                        tables.find((t) => titleOf(t).includes('جنسیت'));
                    if (genderMatch?.id) {
                        this.baseInfoItems!.getAllBaseItemByBaseInfoId(Number(genderMatch.id)).subscribe({
                            next: (items: any) => {
                                const list = Array.isArray(items) ? items : [];
                                this.dynamicFieldChoices = {
                                    ...this.dynamicFieldChoices,
                                    subjectRef: list.map((i: any) => ({
                                        label: i.name || i.itemName || String(i.id),
                                        value: String(i.id),
                                    })),
                                };
                            },
                        });
                    }
                    const refTableMap: { keys: string[]; patterns: string[] }[] = [
                        { keys: ['employmentStatusRefs', 'guarantorEmploymentStatusRefs'], patterns: ['وضعیت اشتغال'] },
                        { keys: ['employmentTypeRefs', 'guarantorEmploymentTypeRefs'], patterns: ['نوع استخدام'] },
                        { keys: ['collateralRefs'], patterns: ['وثیقه', 'وثایق'] },
                        { keys: ['excludedOwnerRelationships'], patterns: ['نسبت'] },
                        { keys: ['inquiryRefs', 'guarantorInquiryRefs'], patterns: ['استعلام'] },
                        { keys: ['documentTypeRef'], patterns: ['مدرک', 'مدارک'] },
                    ];
                    for (const entry of refTableMap) {
                        const matched = tables.find((t) => entry.patterns.some((p) => titleOf(t).includes(p)));
                        if (!matched?.id) continue;
                        this.baseInfoItems!.getAllBaseItemByBaseInfoId(Number(matched.id)).subscribe({
                            next: (items: any) => {
                                const list = Array.isArray(items) ? items : [];
                                const opts = list.map((i: any) => ({
                                    label: i.name || i.itemName || String(i.id),
                                    value: String(i.id),
                                }));
                                const next = { ...this.dynamicFieldChoices };
                                for (const k of entry.keys) next[k] = opts;
                                this.dynamicFieldChoices = next;
                            },
                        });
                    }
                },
            }),
        );
    }
    ngOnInit() {
        this.loadTransactionTypes();
        this.loadOrganTree();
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
                const loanTypeOpts = page.items.map((t) => ({ label: t.title, value: t.id }));
                this.dynamicFieldChoices = {
                    ...this.dynamicFieldChoices,
                    settleLoanTypeIds: loanTypeOpts,
                    deductLoanTypeIds: loanTypeOpts,
                    sharedInsuranceLoanTypeIds: loanTypeOpts,
                };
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
            this.client.list(this.loanTypeId, this.offset, this.limit).subscribe({
                next: (r) => {
                    this.items = r.items;
                    this.hasMore = r.hasMore;
                    this.total = typeof r.total === 'number' ? r.total : (r.hasMore ? this.offset + r.items.length + 1 : this.offset + r.items.length);
                    this.loaded = true;
                    this.loading = false;
                    this.resume();
                },
                error: (e) => {
                    this.items = [];
                    this.total = 0;
                    this.error = this.explain(e);
                    this.loading = false;
                },
            }),
        );
    }
    onPage(event: { first?: number; rows?: number }): void {
        const nextLimit = typeof event.rows === 'number' && event.rows > 0 ? event.rows : this.limit;
        const nextOffset = typeof event.first === 'number' && event.first >= 0 ? event.first : 0;
        if (nextOffset === this.offset && nextLimit === this.limit && this.loaded) return;
        this.limit = nextLimit;
        this.load(nextOffset);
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
    infoDialogVisible = false;
    infoField: PolicyField | null = null;
    openFieldInfo(f: PolicyField) {
        this.infoField = f;
        this.infoDialogVisible = true;
    }
    help(f: PolicyField) {
        return this.meta(f)?.businessMeaning ?? 'عنوان این پارامتر نیازمند بازبینی مرجع کسب‌وکار است.';
    }
    readonly definitionChoices = [
        { label: 'تعریف نشده', value: false },
        { label: 'تعریف در پیش‌نویس', value: true },
    ];
    isDirectChoice(f: PolicyField): boolean {
        if (f.key === 'transactionTypeRef') return true;
        const kind = this.node(f.shape).kind;
        return kind === 'boolean' || kind === 'choice';
    }
    isDirectScalar(f: PolicyField): boolean {
        return f.shape === 'integer' || f.shape === 'text' || f.shape === 'decimal';
    }
    directScalarValue(f: PolicyField): any {
        const e = this.editor(f.key);
        if (!e) return f.shape === 'decimal' ? { value: '', unit: '' } : '';
        try {
            const v = this.value(e);
            if (f.shape === 'decimal') return v && typeof v === 'object' ? v : { value: '', unit: '' };
            return v ?? '';
        } catch {
            return f.shape === 'decimal' ? { value: '', unit: '' } : '';
        }
    }
    private setOrClearScalar(f: PolicyField, nextValue: any, isEmpty: boolean) {
        if (this.readonly || this.busy) return;
        const existing = this.editor(f.key);
        if (isEmpty) {
            if (existing) {
                this.editors = this.editors.filter((x) => x !== existing);
                this.edits?.mark('policy-fields');
                this.review = null;
            }
            return;
        }
        if (!existing) {
            this.editors.push(this.toEditor(f, nextValue));
            this.edits?.mark('policy-fields');
            this.review = null;
            return;
        }
        this.update(existing, nextValue);
    }
    onDirectIntegerChange(f: PolicyField, raw: string) {
        const value = raw ?? '';
        const parsed = /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value) : value;
        this.setOrClearScalar(f, parsed, value === '');
    }
    onDirectTextChange(f: PolicyField, raw: string) {
        const value = raw ?? '';
        this.setOrClearScalar(f, value, value === '');
    }
    formatDecimal(value: unknown): string {
        return formatDecimalInput(value);
    }
    amountInWords(value: unknown): string {
        return numberToPersianWords(value);
    }
    onDirectDecimalInput(f: PolicyField, part: 'value' | 'unit', el: HTMLInputElement) {
        const parsed = part === 'value' ? parseDecimalInput(el.value) : el.value;
        if (part === 'value') {
            el.value = formatDecimalInput(parsed);
        }
        this.onDirectDecimalChange(f, part, parsed);
    }
    decimalMeta(f: PolicyField): { unit: string; placeholder: string; suffix: string; words: boolean } {
        const k = f.key;
        if (k === 'minimumServiceYears' || k === 'minimumPostYears') {
            return { unit: 'سال', placeholder: 'مثلاً 5 سال', suffix: 'سال', words: false };
        }
        if (k === 'minimumRepeatInterval') {
            return { unit: 'ماه', placeholder: 'مثلاً 12 ماه', suffix: 'ماه', words: false };
        }
        if (
            k === 'transactionMaximum' ||
            k === 'minimumRepaidPercent' ||
            k === 'insuranceRate' ||
            this.meta(f)?.section === 'charges'
        ) {
            return { unit: 'درصد', placeholder: 'مثلاً 18 درصد', suffix: 'درصد', words: false };
        }
        return { unit: 'ریال', placeholder: 'مثلاً 1,000,000', suffix: 'ریال', words: true };
    }
    onDirectDecimalChange(f: PolicyField, part: 'value' | 'unit', raw: string) {
        const current = this.directScalarValue(f);
        const next = { ...current, [part]: raw ?? '' };
        const meta = this.decimalMeta(f);
        const empty = !next.value;
        this.setOrClearScalar(f, { value: next.value, unit: meta.unit }, empty);
    }
    private _directChoicesCache = new Map<string, { label: string; value: any }[]>();
    directChoices(f: PolicyField): { label: string; value: any }[] {
        if (f.key === 'transactionTypeRef') return this.transactionTypeOptions;
        const cached = this._directChoicesCache.get(f.shape);
        if (cached) return cached;
        const n = this.node(f.shape);
        const result =
            n.kind === 'boolean'
                ? [
                      { label: 'تعریف نشده', value: '__unset__' },
                      { label: 'بله', value: true },
                      { label: 'خیر', value: false },
                  ]
                : [{ label: 'تعریف نشده', value: '__unset__' }, ...(n.choices ?? [])];
        this._directChoicesCache.set(f.shape, result);
        return result;
    }
    directDropdownValue(f: PolicyField): any {
        const e = this.editor(f.key);
        if (!e) return '__unset__';
        try {
            const v = this.value(e);
            if (f.key === 'transactionTypeRef') return v?.id ? String(v.id) : '__unset__';
            return v === null || v === undefined || v === '' ? '__unset__' : v;
        } catch {
            return '__unset__';
        }
    }
    onDirectDropdownChange(f: PolicyField, nextValue: any) {
        if (this.readonly || this.busy) return;
        const existing = this.editor(f.key);
        if (nextValue === '__unset__') {
            if (existing) this.removeField(existing);
            if (f.key === 'amountMode') {
                this.clearFieldSilent('fixedAmount');
                this.clearFieldSilent('amountFormula');
            }
            if (f.key === 'durationMode') {
                this.clearFieldSilent('fixedMonths');
                this.clearFieldSilent('durationFormula');
            }
            if (f.key === 'insuranceMode') {
                this.clearFieldSilent('insuranceAmount');
                this.clearFieldSilent('insuranceRate');
                this.clearFieldSilent('insuranceFormula');
            }
            if (f.key === 'insuranceCollection') {
                this.clearFieldSilent('insuranceMonths');
            }
            if (f.key === 'partialPayment') {
                this.clearFieldSilent('partialAllocation');
                this.clearFieldSilent('allocationPriority');
            }
            if (f.key === 'partialAllocation') {
                this.clearFieldSilent('allocationPriority');
            }
            if (f.key === 'transactionTypeRef') {
                this.clearFieldSilent('transactionMaximum');
            }
            return;
        }
        const storedValue = f.key === 'transactionTypeRef' ? { id: String(nextValue), revision: '1' } : nextValue;
        if (!existing) {
            this.editors.push(this.toEditor(f, storedValue));
            this.edits?.mark('policy-fields');
            this.review = null;
        } else {
            this.update(existing, storedValue);
        }
        if (f.key === 'amountMode') {
            if (nextValue === 'fixed') {
                this.clearFieldSilent('amountFormula');
            } else if (nextValue === 'formula') {
                this.clearFieldSilent('fixedAmount');
                const af = this.fields.find((x) => x.key === 'amountFormula');
                if (af && !this.editor('amountFormula')) {
                    this.editors.push(this.toEditor(af, emptyPolicyValue(policyNode(af.shape))));
                }
            }
        }
        if (f.key === 'durationMode') {
            if (nextValue === 'fixed') {
                this.clearFieldSilent('durationFormula');
            } else if (nextValue === 'formula') {
                this.clearFieldSilent('fixedMonths');
                const df = this.fields.find((x) => x.key === 'durationFormula');
                if (df && !this.editor('durationFormula')) {
                    this.editors.push(this.toEditor(df, emptyPolicyValue(policyNode(df.shape))));
                }
            }
        }
        if (f.key === 'insuranceMode') {
            if (nextValue === 'fixed') {
                this.clearFieldSilent('insuranceRate');
                this.clearFieldSilent('insuranceFormula');
            } else if (nextValue === 'percentage') {
                this.clearFieldSilent('insuranceAmount');
                this.clearFieldSilent('insuranceFormula');
            } else if (nextValue === 'formula') {
                this.clearFieldSilent('insuranceAmount');
                this.clearFieldSilent('insuranceRate');
                const inf = this.fields.find((x) => x.key === 'insuranceFormula');
                if (inf && !this.editor('insuranceFormula')) {
                    this.editors.push(this.toEditor(inf, emptyPolicyValue(policyNode(inf.shape))));
                }
            }
        }
        if (f.key === 'insuranceCollection' && nextValue === 'once') {
            this.clearFieldSilent('insuranceMonths');
        }
        if (f.key === 'partialPayment' && nextValue === false) {
            this.clearFieldSilent('partialAllocation');
            this.clearFieldSilent('allocationPriority');
        }
        if (f.key === 'partialAllocation') {
            if (nextValue === 'proportional') {
                this.clearFieldSilent('allocationPriority');
            } else if (nextValue === 'priority') {
                const ap = this.fields.find((x) => x.key === 'allocationPriority');
                if (ap && !this.editor('allocationPriority')) {
                    this.editors.push(this.toEditor(ap, emptyPolicyValue(policyNode(ap.shape))));
                }
            }
        }
    }
    fieldByKey(key: string): PolicyField | undefined {
        return this.fields.find((f) => f.key === key);
    }
    private clearFieldSilent(key: string) {
        const existing = this.editor(key);
        if (existing) {
            this.editors = this.editors.filter((x) => x !== existing);
            this.edits?.mark('policy-fields');
            this.review = null;
        }
    }
    setFieldDefined(key: string, defined: boolean) {
        if (defined) {
            this.addField(key);
            return;
        }
        const existing = this.editor(key);
        if (existing) this.removeField(existing);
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
    readonly periodDurationModes = [
        { label: 'ثابت (تعداد ماه)', value: 'months' },
        { label: 'بر اساس فرمول', value: 'formula' },
    ];
    readonly periodFormulaPurposeOptions = Object.entries(PURPOSE_LABELS).map(([value, label]) => ({
        value,
        label,
    }));
    private _periodRowsRaw = '';
    private _periodRowsCache: any[] = [];
    get periodRows(): any[] {
        const e = this.editor('periods');
        if (!e) {
            this._periodRowsRaw = '';
            this._periodRowsCache = [];
            return this._periodRowsCache;
        }
        if (e.raw === this._periodRowsRaw) return this._periodRowsCache;
        try {
            const v = this.value(e);
            this._periodRowsRaw = e.raw;
            this._periodRowsCache = Array.isArray(v) ? v : [];
            return this._periodRowsCache;
        } catch {
            return this._periodRowsCache;
        }
    }
    trackByIndex(index: number) {
        return index;
    }
    private updatePeriodRows(rows: any[]) {
        const pf = this.fieldByKey('periods');
        if (!pf) return;
        const existing = this.editor('periods');
        if (!existing) {
            this.editors.push(this.toEditor(pf, rows));
            this.edits?.mark('policy-fields');
            this.review = null;
        } else {
            this.update(existing, rows);
        }
    }
    get installmentModeValue(): string {
        const f = this.fieldByKey('installmentMode');
        return f ? String(this.directDropdownValue(f) ?? '__unset__') : '__unset__';
    }
    get canAddPeriod(): boolean {
        if (this.readonly || this.busy || this.copying || this.conflict) return false;
        if (this.installmentModeValue === 'single-period') return this.periodRows.length < 1;
        if (this.installmentModeValue === 'multiple-periods') return this.periodRows.length < 200;
        return false;
    }
    onInstallmentModeChange(f: PolicyField, nextValue: any) {
        if (nextValue === this.installmentModeValue) return;
        this.onDirectDropdownChange(f, nextValue);
        if (nextValue === '__unset__') {
            this.clearFieldSilent('periods');
            return;
        }
        if (nextValue === 'single-period' && this.periodRows.length > 1) {
            this.updatePeriodRows([this.periodRows[0]]);
            return;
        }
        if ((nextValue === 'single-period' || nextValue === 'multiple-periods') && this.periodRows.length === 0) {
            this.updatePeriodRows([{ months: 12, growthRate: { value: '0', unit: 'درصد' }, formulas: [] }]);
        }
    }
    addPeriod() {
        if (!this.canAddPeriod) return;
        this.updatePeriodRows([
            ...this.periodRows,
            { months: 12, growthRate: { value: '0', unit: 'درصد' }, formulas: [] },
        ]);
    }
    removePeriod(i: number) {
        if (this.readonly || this.busy) return;
        if (!window.confirm('این دوره از پیش‌نویس حذف شود؟')) return;
        this.updatePeriodRows(this.periodRows.filter((_, idx) => idx !== i));
    }
    movePeriod(i: number, delta: number) {
        if (this.readonly || this.busy) return;
        const rows = [...this.periodRows];
        const next = i + delta;
        if (next < 0 || next >= rows.length) return;
        [rows[i], rows[next]] = [rows[next], rows[i]];
        this.updatePeriodRows(rows);
    }
    periodDurationType(p: any): 'months' | 'formula' {
        return p && Object.prototype.hasOwnProperty.call(p, 'durationFormula') ? 'formula' : 'months';
    }
    setPeriodDurationType(i: number, type: 'months' | 'formula') {
        if (this.readonly || this.busy) return;
        if (this.periodDurationType(this.periodRows[i]) === type) return;
        const rows = this.periodRows.map((p, idx) => {
            if (idx !== i) return p;
            const copy = { ...p };
            if (type === 'months') {
                delete copy.durationFormula;
                copy.months = copy.months ?? 12;
            } else {
                delete copy.months;
                copy.durationFormula = copy.durationFormula ?? { id: '', revision: '' };
            }
            return copy;
        });
        this.updatePeriodRows(rows);
    }
    setPeriodMonths(i: number, raw: string) {
        if (this.readonly || this.busy) return;
        const val =
            raw === '' ? null : /^\d+$/.test(raw) && Number.isSafeInteger(Number(raw)) ? Number(raw) : raw;
        const rows = this.periodRows.map((p, idx) => (idx === i ? { ...p, months: val } : p));
        this.updatePeriodRows(rows);
    }
    setPeriodDurationFormula(i: number, json: string) {
        if (this.readonly || this.busy) return;
        try {
            const ref = JSON.parse(json);
            const rows = this.periodRows.map((p, idx) => (idx === i ? { ...p, durationFormula: ref } : p));
            this.updatePeriodRows(rows);
        } catch {}
    }
    setPeriodGrowthRate(i: number, el: HTMLInputElement) {
        if (this.readonly || this.busy) return;
        const parsed = parseDecimalInput(el.value);
        el.value = formatDecimalInput(parsed);
        const rows = this.periodRows.map((p, idx) =>
            idx === i ? { ...p, growthRate: { value: parsed, unit: 'درصد' } } : p,
        );
        this.updatePeriodRows(rows);
    }
    addPeriodFormula(i: number) {
        if (this.readonly || this.busy) return;
        const rows = this.periodRows.map((p, idx) => {
            if (idx !== i) return p;
            const formulas = Array.isArray(p.formulas) ? [...p.formulas] : [];
            if (formulas.length < 200) {
                formulas.push({ purpose: 'installment', reference: { id: '', revision: '' } });
            }
            return { ...p, formulas };
        });
        this.updatePeriodRows(rows);
    }
    removePeriodFormula(i: number, j: number) {
        if (this.readonly || this.busy) return;
        const rows = this.periodRows.map((p, idx) => {
            if (idx !== i) return p;
            const formulas = (Array.isArray(p.formulas) ? p.formulas : []).filter((_: any, fIdx: number) => fIdx !== j);
            return { ...p, formulas };
        });
        this.updatePeriodRows(rows);
    }
    setPeriodFormulaPurpose(i: number, j: number, purpose: string) {
        if (this.readonly || this.busy) return;
        const rows = this.periodRows.map((p, idx) => {
            if (idx !== i) return p;
            const formulas = (Array.isArray(p.formulas) ? p.formulas : []).map((f: any, fIdx: number) =>
                fIdx === j ? { purpose, reference: { id: '', revision: '' } } : f,
            );
            return { ...p, formulas };
        });
        this.updatePeriodRows(rows);
    }
    setPeriodFormulaRef(i: number, j: number, json: string) {
        if (this.readonly || this.busy) return;
        try {
            const ref = JSON.parse(json);
            const rows = this.periodRows.map((p, idx) => {
                if (idx !== i) return p;
                const formulas = (Array.isArray(p.formulas) ? p.formulas : []).map((f: any, fIdx: number) =>
                    fIdx === j ? { ...f, reference: ref } : f,
                );
                return { ...p, formulas };
            });
            this.updatePeriodRows(rows);
        } catch {}
    }
    readonly cardHeaderTokens = [
        { label: 'شماره کارمندی', token: '{{شماره_کارمندی}}' },
        { label: 'نام و نشان', token: '{{نام_و_نشان}}' },
        { label: 'مدت بازپرداخت', token: '{{مدت_بازپرداخت}}' },
        { label: 'مبلغ کل وام', token: '{{مبلغ_کل_وام}}' },
        { label: 'نوع وام', token: '{{نوع_وام}}' },
        { label: 'تاریخ پرداخت', token: '{{تاریخ_پرداخت}}' },
    ];
    insertCardHeaderToken(f: PolicyField, token: string, el: HTMLTextAreaElement) {
        if (this.readonly || this.busy || this.copying || this.conflict) return;
        const current = String(this.directScalarValue(f) ?? '');
        const start = el.selectionStart ?? current.length;
        const end = el.selectionEnd ?? current.length;
        const before = current.slice(0, start);
        const after = current.slice(end);
        const spacerBefore = before && !/\s$/.test(before) ? ' ' : '';
        const spacerAfter = after && !/^\s/.test(after) ? ' ' : '';
        const next = `${before}${spacerBefore}${token}${spacerAfter}${after}`;
        this.onDirectTextChange(f, next);
        setTimeout(() => {
            if (this.destroyed) return;
            const pos = start + spacerBefore.length + token.length;
            el.focus();
            el.setSelectionRange(pos, pos);
        }, 0);
    }
    private readonly emptyRefs: string[] = [];
    private _refsCache = new Map<string, { raw: string; value: string[] }>();
    refsValue(f: PolicyField): string[] {
        const e = this.editor(f.key);
        if (!e) {
            this._refsCache.delete(f.key);
            return this.emptyRefs;
        }
        const cached = this._refsCache.get(f.key);
        if (cached && cached.raw === e.raw) return cached.value;
        try {
            const v = this.value(e);
            const arr = Array.isArray(v) ? v : this.emptyRefs;
            this._refsCache.set(f.key, { raw: e.raw, value: arr });
            return arr;
        } catch {
            return this.emptyRefs;
        }
    }
    setRefsValue(f: PolicyField, items: string[]) {
        if (this.readonly || this.busy || this.copying || this.conflict) return;
        const clean = Array.from(new Set((items ?? []).map((x) => String(x).trim()).filter(Boolean)));
        const prev = this.refsValue(f);
        if (clean.length === prev.length && clean.every((x, i) => x === prev[i])) return;
        this.setOrClearScalar(f, clean, clean.length === 0);
    }
    refDraft: Record<string, string> = {};
    refDraftError: Record<string, string> = {};
    addRefToken(f: PolicyField, input?: HTMLInputElement) {
        if (this.readonly || this.busy || this.copying || this.conflict) return;
        const val = (this.refDraft[f.key] ?? input?.value ?? '').trim();
        if (!val) {
            this.refDraftError[f.key] = 'ابتدا عنوان یا کد مورد را وارد کنید.';
            input?.focus();
            return;
        }
        this.refDraftError[f.key] = '';
        const current = this.refsValue(f);
        if (!current.includes(val) && current.length < 200) {
            this.setRefsValue(f, [...current, val]);
        }
        this.refDraft[f.key] = '';
        if (input) input.value = '';
    }
    removeRefToken(f: PolicyField, item: string) {
        if (this.readonly || this.busy || this.copying || this.conflict) return;
        const next = this.refsValue(f).filter((x) => x !== item);
        this.setRefsValue(f, next);
        if (f.key === 'organizationRefs') {
            this.selectedOrganNodes = this.selectedOrganNodes.filter((n) => String(n.key ?? n.data?.id) !== item);
        }
    }
    refItemLabel(f: PolicyField, item: string): string {
        if (f.key === 'organizationRefs') return this.organLabels.get(item) ?? item;
        if (f.key === 'postRefs') {
            const cached = this.postLabels.get(item);
            if (cached) return cached;
            const [baseId, unitId] = item.split(':');
            const testPost = this.testTreePosts.find((p) => p.id === baseId);
            if (testPost) {
                const unitName = unitId ? this.organLabels.get(unitId) : undefined;
                return unitName ? `${testPost.title} (${unitName})` : testPost.title;
            }
            return item;
        }
        const opts = this.dynamicFieldChoices[f.key];
        return opts?.find((o) => o.value === item)?.label ?? item;
    }
    organTreeNodes: TreeNode[] = [];
    private allOrganTreeNodes: TreeNode[] = [];
    selectedOrganNodes: TreeNode[] = [];
    selectedPostOrganNode: TreeNode | null = null;
    organSearch = '';
    organTreeLoading = false;
    organTreeError = '';
    unitPosts: { id: string; title: string }[] = [];
    postListLoading = false;
    postListError = '';
    private organLabels = new Map<string, string>();
    private readonly testTreePosts: { id: string; title: string }[] = [
        { id: 'test-post-deputy', title: 'معاون' },
        { id: 'test-post-chief', title: 'رئیس' },
        { id: 'test-post-actioner', title: 'اقدامگر' },
        { id: 'test-post-expert', title: 'کارشناس' },
    ];
    private postLabels = new Map<string, string>(
        this.testTreePosts.map((p) => [p.id, p.title]),
    );
    private toOrganTreeNodes(items: any[]): TreeNode[] {
        const list = Array.isArray(items) ? items : [];
        const byId = new Map<string, TreeNode>();
        const roots: TreeNode[] = [];
        for (const item of list) {
            const id = String(item?.id ?? '');
            if (!id) continue;
            const label = item?.Title || item?.title || item?.name || id;
            this.organLabels.set(id, label);
            const hasChildren = item?.IsParent === true || item?.IsParent === 1 || item?.isParent === true || item?.isParent === 1;
            byId.set(id, {
                key: id,
                label,
                data: item,
                leaf: !hasChildren,
                children: [],
            });
        }
        for (const item of list) {
            const id = String(item?.id ?? '');
            const parentId = item?.ParentId != null ? String(item.ParentId) : item?.parentId != null ? String(item.parentId) : '';
            const node = byId.get(id);
            if (!node) continue;
            const parent = parentId ? byId.get(parentId) : undefined;
            if (parent && parent !== node) {
                parent.children = parent.children ?? [];
                parent.children.push(node);
                parent.leaf = false;
            } else {
                roots.push(node);
            }
        }
        return roots;
    }
    private filterOrganNodes(nodes: TreeNode[], query: string): TreeNode[] {
        const q = query.trim().toLocaleLowerCase('fa');
        if (!q) return nodes;
        const result: TreeNode[] = [];
        for (const n of nodes) {
            const matchedChildren = n.children?.length ? this.filterOrganNodes(n.children, q) : [];
            const selfMatches = (n.label ?? '').toLocaleLowerCase('fa').includes(q);
            if (selfMatches || matchedChildren.length) {
                result.push({
                    ...n,
                    expanded: matchedChildren.length > 0,
                    children: matchedChildren.length ? matchedChildren : n.children,
                });
            }
        }
        return result;
    }
    private collectSelectedOrganNodes(nodes: TreeNode[], selectedIds: Set<string>, out: TreeNode[]) {
        for (const n of nodes) {
            const id = String(n.key ?? n.data?.id ?? '');
            if (id && selectedIds.has(id)) out.push(n);
            if (n.children?.length) this.collectSelectedOrganNodes(n.children, selectedIds, out);
        }
    }
    private syncSelectedOrganNodes() {
        const f = this.fieldByKey('organizationRefs');
        if (!f) return;
        const ids = new Set(this.refsValue(f));
        const matched: TreeNode[] = [];
        this.collectSelectedOrganNodes(this.organTreeNodes, ids, matched);
        this.selectedOrganNodes = matched;
    }
    loadOrganTree(filter?: string) {
        if (filter !== undefined && this.allOrganTreeNodes.length) {
            this.organTreeNodes = this.filterOrganNodes(this.allOrganTreeNodes, filter);
            this.syncSelectedOrganNodes();
            return;
        }
        if (!this.oauthUserService) return;
        this.organTreeLoading = true;
        this.organTreeError = '';
        this.subscriptions.add(
            this.oauthUserService.getVirtualOrgan().subscribe({
                next: (res: any) => {
                    const list = Array.isArray(res) ? res : (res?.data ?? []);
                    this.allOrganTreeNodes = this.toOrganTreeNodes(list);
                    this.organTreeNodes = filter?.trim()
                        ? this.filterOrganNodes(this.allOrganTreeNodes, filter)
                        : this.allOrganTreeNodes;
                    this.syncSelectedOrganNodes();
                    this.organTreeLoading = false;
                },
                error: () => {
                    this.organTreeError = 'دریافت درخت سازمانی از OAuth ممکن نشد.';
                    this.organTreeLoading = false;
                },
            }),
        );
    }
    onOrganNodeExpand(event: { node: TreeNode }) {
        const node = event?.node;
        if (!node || node.leaf || (node.children && node.children.length > 0) || !this.oauthUserService) return;
        const unitId = Number(node.data?.id ?? node.key);
        if (!Number.isFinite(unitId) || unitId <= 0) return;
        this.organTreeLoading = true;
        this.subscriptions.add(
            this.oauthUserService.getVirtualByOrganIdAndPermissions({ id: unitId, permissionFilter: 1 }).subscribe({
                next: (res: any) => {
                    const list = Array.isArray(res) ? res : (res?.data ?? []);
                    const children = this.toOrganTreeNodes(list);
                    node.children = children;
                    node.leaf = children.length === 0;
                    this.syncSelectedOrganNodes();
                    this.organTreeLoading = false;
                },
                error: () => {
                    this.organTreeLoading = false;
                },
            }),
        );
    }
    onPostOrganSelect(node: TreeNode) {
        if (!node || !this.oauthUserService) return;
        this.selectedPostOrganNode = node;
        const unitId = String(node.data?.id ?? node.key ?? '');
        const unitLabel = node.label ?? '';
        if (!unitId) return;
        this.postListLoading = true;
        this.postListError = '';
        this.unitPosts = [];
        this.subscriptions.add(
            this.oauthUserService.getOrganPosts(unitId).subscribe({
                next: (rows: any[]) => {
                    const oauthPosts = (rows ?? []).map((p: any) => {
                        const id = String(p?.id ?? '');
                        const title = p?.Title || p?.title || p?.name || id;
                        if (id) {
                            this.postLabels.set(id, unitLabel ? `${title} (${unitLabel})` : title);
                        }
                        return { id, title };
                    }).filter((p) => !!p.id);
                    const existingTitles = new Set(oauthPosts.map((p) => p.title));
                    const testPosts = this.testTreePosts
                        .filter((p) => !existingTitles.has(p.title))
                        .map((p) => {
                            const id = `${p.id}:${unitId}`;
                            this.postLabels.set(id, unitLabel ? `${p.title} (${unitLabel})` : p.title);
                            return { id, title: p.title };
                        });
                    this.unitPosts = [...oauthPosts, ...testPosts];
                    this.postListLoading = false;
                },
                error: () => {
                    this.unitPosts = this.testTreePosts.map((p) => {
                        const id = `${p.id}:${unitId}`;
                        this.postLabels.set(id, unitLabel ? `${p.title} (${unitLabel})` : p.title);
                        return { id, title: p.title };
                    });
                    this.postListError = '';
                    this.postListLoading = false;
                },
            }),
        );
    }
    isPostSelected(f: PolicyField, postId: string): boolean {
        return this.refsValue(f).includes(postId);
    }
    togglePostRef(f: PolicyField, post: { id: string; title: string }) {
        if (this.readonly || this.busy || this.copying || this.conflict) return;
        const current = this.refsValue(f);
        if (current.includes(post.id)) {
            this.setRefsValue(f, current.filter((x) => x !== post.id));
        } else if (current.length < 200) {
            const unitLabel = this.selectedPostOrganNode?.label ?? '';
            this.postLabels.set(post.id, unitLabel ? `${post.title} (${unitLabel})` : post.title);
            this.setRefsValue(f, [...current, post.id]);
        }
    }
    onOrganNodeSelect(f: PolicyField, node: TreeNode) {
        if (this.readonly || this.busy || this.copying || this.conflict || !node) return;
        const id = String(node.key ?? node.data?.id ?? '');
        if (!id) return;
        if (node.label) this.organLabels.set(id, node.label);
        const current = this.refsValue(f);
        if (!current.includes(id) && current.length < 200) {
            this.setRefsValue(f, [...current, id]);
        }
        this.syncSelectedOrganNodes();
    }
    onOrganNodeUnselect(f: PolicyField, node: TreeNode) {
        if (this.readonly || this.busy || this.copying || this.conflict || !node) return;
        const id = String(node.key ?? node.data?.id ?? '');
        if (!id) return;
        this.setRefsValue(
            f,
            this.refsValue(f).filter((x) => x !== id),
        );
        this.syncSelectedOrganNodes();
    }
    gotoField(parameter: string) {
        const key = parameter.replace(/^configuration\./, '').split(/[.\[]/)[0];
        this.parameterSearch = '';
        this.section =
            key === 'installmentMode' || key === 'periods'
                ? 'installment-periods'
                : key === 'formulaReferences'
                  ? 'validation'
                  : this.meta(key)?.section ?? (key === 'effectiveRange' ? 'general' : 'validation');
        this.focus(this.meta(key) ? 'policy-field-' + key : 'policy-section-heading');
    }
    changeSection(id: string) {
        this.section = id;
        if (id === 'eligibility') this.syncSelectedOrganNodes();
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
        const duplicateVersion = this.items.find(
            (v) =>
                v.loanTypeId === this.loanTypeId &&
                v.effectiveFrom === this.effectiveFrom &&
                v.id !== (this.copying ? null : this.selected?.id),
        );
        if (duplicateVersion) {
            this.error = 'برای این نوع وام در این تاریخ قبلاً قانون ثبت شده است.';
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
            range = { from: this.effectiveFrom };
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
        if (!this.evaluationDate) {
            this.evaluationDate = this.effectiveFrom || new Date().toISOString().slice(0, 10);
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

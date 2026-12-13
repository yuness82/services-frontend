import { LoanAdministrationNavComponent } from '../../shared/loan-administration-nav.component';
import { DynamicFilterModule } from '../../components/dynamic-filter/dynamic-filter.module';
import { IFormStructure } from '../../components/dynamic-filter/form.type';
import { DynamicTableModule } from '../../components/table/dynamic-table.module';
import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { InputTextModule } from 'primeng/inputtext';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { CatalogClient, CatalogCommand, CatalogDocument, CatalogKind, CatalogRecord } from './catalog.client';
import { PersianTimestampPipe } from '../../foundation/ui/persian-presentation';
import { EditBoundaryDirective, allowEditLeave } from '../../foundation/ui/unsaved-changes';
import { PolicyClient, PolicyVersion } from '../loan-policies/policy.client';
@Component({
    standalone: true,
    imports: [
        LoanAdministrationNavComponent,
        ReferenceUiModule,
        DropdownModule,
        DynamicFilterModule,
        DynamicTableModule,
        CommonModule,
        FormsModule,
        HttpClientModule,
        RouterModule,
        ButtonModule,
        InputTextModule,
        PageFrameComponent,
        PersianTimestampPipe,
        EditBoundaryDirective,
    ],
    templateUrl: './catalog.component.html',
    styleUrls: ['../../foundation/ui/application-workspace.scss', '../../foundation/ui/admin-workspace.scss'],
})
export class CatalogComponent implements OnInit, OnDestroy {
    sortChoices=[{label:'ترتیب دریافت از سرور',value:'recent'},{label:'عنوان',value:'title'},{label:'کد',value:'code'}];
    documentKinds=[{label:'بخشنامه',value:'circular'},{label:'اطلاعیه',value:'notice'}];
    get groupChoices() { const items=this.groups.map(g=>({label:`${g.code} — ${g.title}`,value:g.id}));for(const id of [this.fields.groupId,this.groupFilter])if(id&&!items.some(g=>g.value===id))items.push({label:'گروه فعلی؛ عنوان مرجع بازیابی نشده',value:id});return items; }
    get debtChoices() { const items=this.debts.map(d=>({label:`${d.code} — ${d.title}`,value:d.ref}));if(this.fields.debtCodeRef&&!items.some(d=>d.value===this.fields.debtCodeRef))items.push({label:'مرجع فعلی؛ عنوان بازیابی نشده',value:this.fields.debtCodeRef});return items; }
    filterOptions: IFormStructure[] = [
        { type: 'text', name: 'search', label: 'کد یا عنوان', column: '6' },
        {
            type: 'dropdown',
            name: 'active',
            label: 'وضعیت',
            column: '6',
            selectOptions: [
                { label: 'فعال', value: 'true' },
                { label: 'غیرفعال', value: 'false' },
            ],
        },
    ];
    filterCatalog(value: Record<string, any>) {
        if (this.busy) return;
        this.search = value.search ?? '';
        this.activeFilter = value.active ?? '';
        this.load(0);
    }
    resetCatalog(value: Record<string, any>) {
        if (this.busy) return;
        this.groupFilter = '';
        this.filterCatalog(value);
    }

    @ViewChild(EditBoundaryDirective) edits?: EditBoundaryDirective;
    conflict = false;
    sortBy = 'recent';
    recoveryKey = '';
    policies: PolicyVersion[] = [];
    policiesLoading = false;
    policyError = '';
    historyFor: CatalogRecord | null = null;
    historyLoading = false;
    private historySequence = 0;
    get sortedItems() {
        return this.sortBy === 'recent'
            ? this.items
            : [...this.items].sort((a, b) =>
                  (this.sortBy === 'code' ? a.code : a.title).localeCompare(
                      this.sortBy === 'code' ? b.code : b.title,
                      'fa',
                  ),
              );
    }
    groupsContain(id: string) {
        return this.groups.some((g) => g.id === id);
    }
    get metadataLocked() {
        return !!this.selected && (!this.selected.active || (this.kind === 'groups' && !!this.selected.hasTypes));
    }
    metadataRestriction(item: CatalogRecord | null) {
        if (!item) return '';
        if (this.kind === 'groups' && item.hasTypes)
            return 'این گروه دارای نوع وام است؛ مشخصات قابل ویرایش نیست و تغییر وضعیت آن نیز مجاز نیست.';
        if (!item.active)
            return 'رکورد غیرفعال است؛ مشخصات قابل ویرایش نیست. فعال‌سازی، عملیات مستقل با کنترل دسترسی است.';
        if (this.kind === 'types' && item.hasRule)
            return 'قانون مرتبط ثبت شده است؛ فقط کد بدهی قابل ویرایش است. تغییر وضعیت، عملیات مستقل است.';
        return '';
    }
    displayValue(key: string, value: string) {
        if (!value) return 'ثبت نشده';
        if (key === 'groupId')
            return this.groups.find((g) => g.id === value)?.title || 'گروه ثبت‌شده؛ عنوان در فهرست فعلی در دسترس نیست';
        if (key === 'debtCodeRef')
            return this.debts.find((d) => d.ref === value)?.title || 'مرجع کد بدهی؛ عنوان در دسترس نیست';
        return value || 'ثبت نشده';
    }
    get changes() {
        if (!this.selected) return [];
        const labels: Record<string, string> = {
            code: 'کد',
            title: 'عنوان',
            groupId: 'گروه وام',
            debtCodeRef: 'کد بدهی',
        };
        return Object.keys(this.fields)
            .filter(
                (k) =>
                    (this.kind === 'types' || ['code', 'title'].includes(k)) &&
                    String(this.selected![k] ?? '') !== this.fields[k],
            )
            .map((k) => ({
                key: k,
                label: labels[k],
                before: this.displayValue(k, String(this.selected![k] ?? '')),
                after: this.displayValue(k, this.fields[k]),
            }));
    }
    closeEditor() {
        if (this.busy || !allowEditLeave(this.edits, () => this.closeEditor())) return;
        this.editing = false;
        this.selected = null;
        this.documents = [];
        this.policies = [];
    }
    private focusEditor() {
        setTimeout(() => document.getElementById('catalog-editor-heading')?.focus(), 0);
    }
    eventTitle(action: string) {
        return (
            (
                {
                    create: 'ایجاد رکورد',
                    edit: 'ویرایش مشخصات',
                    state: 'تغییر مستقل وضعیت',
                    'attach-document': 'ثبت پیوند سند',
                } as Record<string, string>
            )[action] || 'تغییر ثبت‌شده'
        );
    }
    eventChanges(event: any) {
        return ['code', 'title', 'active', 'groupId', 'debtCodeRef']
            .filter((k) => event.before && event.before[k] !== event.after[k])
            .map((k) => ({
                label: (
                    {
                        code: 'کد',
                        title: 'عنوان',
                        active: 'وضعیت',
                        groupId: 'گروه وام',
                        debtCodeRef: 'کد بدهی',
                    } as Record<string, string>
                )[k],
                before:
                    k === 'active'
                        ? typeof event.before.active !== 'boolean'
                            ? 'ثبت نشده'
                            : event.before.active
                              ? 'فعال'
                              : 'غیرفعال'
                        : this.displayValue(k, event.before[k]),
                after:
                    k === 'active' ? (event.after.active ? 'فعال' : 'غیرفعال') : this.displayValue(k, event.after[k]),
            }));
    }
    loadPolicies() {
        if (!this.selected || this.kind !== 'types' || this.policiesLoading) return;
        const id = this.selected.id;
        this.policiesLoading = true;
        this.policyError = '';
        this.subscriptions.add(
            this.policyClient.list(id, 0).subscribe({
                next: (r) => {
                    if (this.selected?.id === id) {
                        this.policies = r.items;
                        this.policiesLoading = false;
                    }
                },
                error: () => {
                    if (this.selected?.id === id) {
                        this.policiesLoading = false;
                        this.policies = [];
                        this.policyError = 'دسترسی یا دریافت قوانین این نوع وام تأیید نشد؛ قانون مصوب فرض نمی‌شود.';
                    }
                },
            }),
        );
    }
    kind: CatalogKind = 'groups';
    items: CatalogRecord[] = [];
    groups: CatalogRecord[] = [];
    debts: { ref: string; code: string; title: string }[] = [];
    documents: CatalogDocument[] = [];
    history: { actorRef: string; action: string; after: CatalogRecord; recordedAt: string }[] = [];
    loading = false;
    documentsLoading = false;
    loaded = false;
    error = '';
    message = '';
    debtError = '';
    documentError = '';
    search = '';
    activeFilter = '';
    groupFilter = '';
    groupSearch = '';
    groupLookupError = '';
    groupLookupBusy = false;
    moreGroups = false;
    private nextGroupOffset = 0;
    private appliedGroupSearch = '';
    private groupRequest?: Subscription;
    offset = 0;
    hasMore = false;
    editing = false;
    selected: CatalogRecord | null = null;
    fields = { code: '', title: '', groupId: '', debtCodeRef: '' };
    doc = { kind: 'circular', title: '', documentRef: '' };
    pending: CatalogCommand | null = null;
    private subscriptions = new Subscription();
    get busy() {
        return this.loading || this.documentsLoading || !!this.pending;
    }
    get groupInChoices() {
        return this.groups.some((g) => g.id === this.fields.groupId);
    }
    get debtInChoices() {
        return this.debts.some((d) => d.ref === this.fields.debtCodeRef);
    }
    constructor(
        private client: CatalogClient,
        private route: ActivatedRoute,
        private policyClient: PolicyClient,
    ) {}
    ngOnInit() {
        this.subscriptions.add(
            this.route.data.subscribe((d) => {
                if (this.busy) {
                    this.error = 'ابتدا نتیجه عملیات جاری را پیگیری کنید.';
                    return;
                }
                this.kind = d['catalogKind'] === 'types' ? 'types' : 'groups';
                this.editing = false;
                this.selected = null;
                this.documents = [];
                this.history = [];
                this.groupFilter = this.route.snapshot?.queryParamMap?.get('group') ?? '';
                this.load(0);
                if (this.kind === 'types') {
                    this.loadGroups();
                    this.subscriptions.add(
                        this.client.debts().subscribe({
                            next: (rows) => {
                                this.debts = rows;
                                this.debtError = '';
                            },
                            error: () => {
                                this.debts = [];
                                this.debtError = 'فهرست تأییدشده کد بدهی در دسترس نیست.';
                            },
                        }),
                    );
                }
            }),
        );
    }
    private explain(e: HttpErrorResponse) {
        const code = e.error?.code;
        const messages: Record<string, string> = {
            CATALOG_DUPLICATE:
                'کد یا عنوان در کل کاتالوگ همین دسته تکراری است؛رکوردهای غیرفعال نیز در یکتایی لحاظ می‌شوند.',
            CATALOG_REFERENCED_GROUP: 'گروه دارای نوع وام قابل ویرایش نیست.',
            CATALOG_INACTIVE_GROUP: 'گروه غیرفعال قابل ویرایش نیست.',
            CATALOG_INACTIVE_TYPE: 'نوع وام غیرفعال قابل ویرایش نیست.',
            CATALOG_TYPE_HAS_RULE: 'نوع وام دارای قانون فقط با فرمان کد بدهی قابل ویرایش است.',
            CATALOG_STATE_POLICY_REQUIRED: 'تغییر وضعیت نیازمند تصمیم معتبر است.',
            CATALOG_DOCUMENT_EDIT_RESTRICTED: 'پیوست نوع وام غیرفعال یا دارای قانون قابل تغییر نیست.',
        };
        return (
            messages[code] ??
            apiErrorMessages(e)
                .map((x) => x.message)
                .join(' ')
        );
    }
    load(offset: number) {
        if (this.busy || offset < 0) return;
        this.loading = true;
        this.items = [];
        this.error = '';
        this.subscriptions.add(
            this.client
                .list(this.kind, {
                    offset: String(offset),
                    limit: '20',
                    ...(this.search ? { search: this.search } : {}),
                    ...(this.activeFilter ? { active: this.activeFilter } : {}),
                    ...(this.kind === 'types' && this.groupFilter ? { groupId: this.groupFilter } : {}),
                })
                .subscribe({
                    next: (p) => {
                        this.items = p.items;
                        this.offset = p.offset;
                        this.hasMore = p.hasMore;
                        this.loading = false;
                        this.loaded = true;
                    },
                    error: (e) => {
                        this.loading = false;
                        this.loaded = false;
                        this.hasMore = false;
                        this.error = this.explain(e);
                    },
                }),
        );
    }
    loadGroups(append = false) {
        if (append && (this.groupLookupBusy || !this.moreGroups)) return;
        this.groupRequest?.unsubscribe();
        if (!append) {
            this.appliedGroupSearch = this.groupSearch.trim();
            this.nextGroupOffset = 0;
            this.moreGroups = false;
            this.groups = [];
        }
        this.groupLookupBusy = true;
        this.groupLookupError = '';
        const query = this.appliedGroupSearch;
        this.groupRequest = this.client.list('groups', {
            limit: '100', offset: String(this.nextGroupOffset), ...(query ? {search: query} : {}),
        }).subscribe({
            next: page => {
                this.groups = append ? [...new Map([...this.groups, ...page.items].map(g => [g.id, g])).values()] : page.items;
                this.nextGroupOffset = page.offset + page.items.length;
                this.moreGroups = page.hasMore && page.items.length > 0;
                this.groupLookupBusy = false;
            },
            error: error => {
                this.groupLookupError = this.explain(error);
                this.groupLookupBusy = false;
            },
        });
        this.subscriptions.add(this.groupRequest);
    }
    newRecord() {
        if (this.busy || !allowEditLeave(this.edits, () => this.newRecord())) return;
        this.selected = null;
        this.documents = [];
        this.history = [];
        this.editing = true;
        this.fields = { code: '', title: '', groupId: '', debtCodeRef: '' };
        this.message = '';
        this.error = '';
        this.conflict = false;
        this.policies = [];
        this.policiesLoading = false;
        this.historyFor = null;
        this.doc = { kind: 'circular', title: '', documentRef: '' };
        this.focusEditor();
    }
    open(item: CatalogRecord) {
        if (this.busy || !allowEditLeave(this.edits, () => this.open(item))) return;
        this.loading = true;
        this.error = '';
        this.subscriptions.add(
            this.client.read(this.kind, item.id).subscribe({
                next: (value) => {
                    this.selected = value;
                    this.fields = {
                        code: value.code,
                        title: value.title,
                        groupId: value.groupId ?? '',
                        debtCodeRef: value.debtCodeRef ?? '',
                    };
                    this.editing = true;
                    this.conflict = false;
                    this.policies = [];
                    this.policiesLoading = false;
                    this.policyError = '';
                    this.doc = { kind: 'circular', title: '', documentRef: '' };
                    this.loading = false;
                    if (this.kind === 'types') this.loadDocuments(value.id);
                    this.focusEditor();
                },
                error: (e) => {
                    this.loading = false;
                    this.error = this.explain(e);
                },
            }),
        );
    }
    save(valid: boolean) {
        if (!valid || this.busy || this.metadataLocked || this.conflict) return;
        const body =
            this.kind === 'types' && this.selected?.hasRule
                ? { debtCodeRef: this.fields.debtCodeRef }
                : this.kind === 'types'
                  ? { ...this.fields }
                  : { code: this.fields.code, title: this.fields.title };
        this.start(this.selected ? 'edit' : 'create', this.selected?.id ?? null, {
            ...body,
            ...(this.selected ? { expectedRevision: this.selected.revision } : {}),
        });
    }
    changeState(item: CatalogRecord) {
        if (!allowEditLeave(this.edits, () => this.changeState(item))) return;
        if (
            this.busy ||
            (this.kind === 'groups' && item.hasTypes) ||
            !window.confirm(
                `${item.title} ${item.active ? 'غیرفعال' : 'فعال'} شود؟ تغییر مستقل وضعیت ثبت می‌شود؛ سوابق، درخواست‌ها و تعهدات قبلی حذف یا خودکار بی‌اعتبار نمی‌شوند.`,
            )
        )
            return;
        this.start('state', item.id, { expectedRevision: item.revision, active: !item.active });
    }
    private start(action: CatalogCommand['action'], id: string | null, body: Record<string, unknown>) {
        this.pending = { kind: this.kind, action, id, key: crypto.randomUUID(), body };
        this.sendPending();
    }
    sendPending() {
        if (!this.pending || this.loading) return;
        this.loading = true;
        this.error = '';
        this.message = '';
        const command = this.pending;
        this.subscriptions.add(
            this.client.write(command).subscribe({
                next: (value) => {
                    this.completed(value, command);
                },
                error: (e: HttpErrorResponse) => {
                    this.loading = false;
                    this.error = this.explain(e);
                    if (e.status >= 400 && e.status < 500) {
                        this.pending = null;
                        if (e.status === 409) {
                            this.conflict = e.error?.code !== 'CATALOG_DUPLICATE';
                            this.error += ' ورودی فرم حفظ شده است.';
                            if (this.conflict) this.error += ' رکورد را دوباره بازیابی کنید.';
                        }
                    } else this.error += ' نتیجه نامعلوم است؛همان شناسه و ورودی را پیگیری کنید.';
                },
            }),
        );
    }
    private completed(value: CatalogRecord, command: CatalogCommand) {
        this.pending = null;
        this.loading = false;
        this.conflict = false;
        this.message = 'عملیات ثبت شد؛ تاریخچه محفوظ است.';
        this.selected = value;
        if (command.action === 'attach-document') {
            this.edits?.saved('catalog-document');
            this.doc = { kind: 'circular', title: '', documentRef: '' };
        } else {
            this.fields = {
                code: value.code,
                title: value.title,
                groupId: value.groupId ?? '',
                debtCodeRef: value.debtCodeRef ?? '',
            };
            this.edits?.saved('catalog-fields');
        }
        this.load(0);
        if (this.kind === 'types') this.loadDocuments(value.id);
    }
    recover(key: string) {
        if (!key || this.loading || (this.pending && key !== this.pending.key)) return;
        const command = this.pending;
        this.loading = true;
        this.error = '';
        this.subscriptions.add(
            this.client.recover(this.kind, key).subscribe({
                next: (value) => {
                    if (command) this.completed(value, command);
                    else {
                        this.loading = false;
                        this.message = 'نتیجه قبلی بازیابی شد؛ رکورد تازه ایجاد نشد.';
                        this.load(0);
                    }
                },
                error: (e) => {
                    this.loading = false;
                    this.error = 'نتیجه ذخیره قبلی قابل تأیید نیست. ' + this.explain(e);
                },
            }),
        );
    }
    private loadDocuments(id: string) {
        this.documentError = '';
        this.documents = [];
        this.documentsLoading = true;
        this.subscriptions.add(
            this.client.documents(id).subscribe({
                next: (d) => {
                    if (this.selected?.id === id) {
                        this.documents = d;
                        this.documentsLoading = false;
                    }
                },
                error: () => {
                    if (this.selected?.id === id) {
                        this.documentsLoading = false;
                        this.documentError = 'بازیابی سوابق فایل در دسترس نیست.';
                    }
                },
            }),
        );
    }
    attach(valid: boolean) {
        if (!valid || this.busy || this.conflict || !this.selected || !this.selected.active || this.selected.hasRule)
            return;
        this.start('attach-document', this.selected.id, { ...this.doc, expectedRevision: this.selected.revision });
    }
    download(d: CatalogDocument) {
        if (this.busy || !this.selected) return;
        this.subscriptions.add(
            this.client.download(this.selected.id, d.id).subscribe({
                next: (blob) => {
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'catalog-document.bin';
                    a.click();
                    URL.revokeObjectURL(url);
                },
                error: () => (this.documentError = 'نسخه فایل قابل بازیابی یا تأیید نیست.'),
            }),
        );
    }
    showHistory(item: CatalogRecord) {
        if (this.busy) return;
        this.history = [];
        this.historyFor = item;
        this.historyLoading = true;
        const sequence = ++this.historySequence;
        this.subscriptions.add(
            this.client.history(this.kind, item.id).subscribe({
                next: (h) => {
                    if (sequence === this.historySequence) {
                        this.history = h;
                        this.historyLoading = false;
                    }
                },
                error: (e) => {
                    if (sequence === this.historySequence) {
                        this.error = this.explain(e);
                        this.historyLoading = false;
                    }
                },
            }),
        );
    }
    ngOnDestroy() {
        this.subscriptions.unsubscribe();
    }
}

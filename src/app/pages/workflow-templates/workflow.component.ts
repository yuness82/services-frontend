import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit, Optional } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TreeNode } from 'primeng/api';
import { TreeModule } from 'primeng/tree';
import { MultiSelectModule } from 'primeng/multiselect';
import { DialogModule } from 'primeng/dialog';
import { OrganTreeModule } from '../../components/organ-tree/organ-tree.module';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { LoanAdministrationNavComponent } from '../../shared/loan-administration-nav.component';
import { UserService } from '@/@services/user.service';
import { IFormStructure } from '../../components/dynamic-filter/form.type';
import { apiErrorMessages } from '../../foundation/http/api-error';
import {
    Action,
    Binding,
    Definition,
    Options,
    Post,
    Revision,
    Snapshot,
    Step,
    Summary,
    WorkflowClient,
    ordered,
} from './workflow.client';

const empty = (): Definition => ({
    name: '',
    purpose: '',
    description: '',
    typeId: null,
    steps: [],
});
@Component({
    standalone: true,
    imports: [CommonModule, FormsModule, TreeModule, MultiSelectModule, DialogModule, OrganTreeModule, ReferenceUiModule, LoanAdministrationNavComponent],
    templateUrl: './workflow.component.html',
    styleUrls: ['./workflow.component.scss'],
})
export class WorkflowComponent implements OnInit {
    constructor(
        private api: WorkflowClient,
        @Optional() private oauthUserService?: UserService,
    ) {}
    rows: Summary[] = [];
    options: Options = { units: [], types: [] };
    tree: TreeNode[] = [];
    private allTree: TreeNode[] = [];
    organSearch = '';
    startPostIds: number[] = [];
    confirmVisible = false;
    confirmTitle = 'تأیید عملیات';
    confirmMessage = '';
    confirmAcceptLabel = 'تأیید';
    confirmSeverity: 'danger' | 'primary' = 'primary';
    private confirmAction: (() => void) | null = null;
    private confirmReject: (() => void) | null = null;
    organTreeLoading = false;
    nodes = new Map<number, TreeNode>();
    posts = new Map<number, Post[]>();
    loadingPosts = new Set<number>();
    private readonly fallbackPosts: Post[] = [
        { id: 90001, title: 'معاون', priority: 1 },
        { id: 90002, title: 'رئیس', priority: 2 },
        { id: 90003, title: 'اقدامگر', priority: 3 },
        { id: 90004, title: 'کارشناس', priority: 4 },
    ];
    bindings: Binding[] = [];
    d = empty();
    baseline = '';
    id = '';
    base: Snapshot | null = null;
    screen: 'list' | 'editor' | 'preview' = 'list';
    historical = false;
    selected = '';
    dragging = '';
    busy = false;
    error = '';
    notice = '';
    validation: string[] | null = null;
    history: Revision[] | null = null;
    query = '';
    searchCriteria: {
        name?: string;
        purpose?: string;
        typeId?: string;
        unit?: string;
        post?: string;
    } = {};
    filteredRows: Summary[] = [];
    sort: 'date' | 'name' = 'date';
    copyName = '';
    private readonly dates = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'short', timeStyle: 'short' });
    formatDate(iso: string) {
        return this.dates.format(new Date(iso));
    }
    filters: IFormStructure[] = [
        { type: 'text', name: 'name', label: 'نام الگو', column: '4' },
        { type: 'text', name: 'purpose', label: 'هدف گردش کار', column: '4' },
        {
            type: 'dropdown',
            name: 'typeId',
            label: 'نوع وام',
            column: '4',
            filter: true,
            selectOptions: [
                { label: 'همه انواع وام', value: '' },
                { label: 'عمومی', value: '__general__' },
            ],
        },
        { type: 'text', name: 'unit', label: 'واحد / درخت سازمانی', column: '6' },
        { type: 'text', name: 'post', label: 'پست سازمانی', column: '6' },
    ];
    columns = [
        { title: 'الگوی گردش‌کار' },
        { title: 'واحد آغاز / نوع وام' },
        { title: 'نسخه / مراحل' },
        { title: 'آخرین تغییر' },
        { title: 'عملیات' },
    ];
    actions: { value: Action; label: string }[] = [
        { value: 'initiate', label: 'آغاز و ارسال' },
        { value: 'approve', label: 'بررسی و تأیید' },
        { value: 'final', label: 'تأیید نهایی' },
        { value: 'initiate-final', label: 'آغاز و تأیید نهایی' },
    ];
    private normalizeFa(v: unknown): string {
        return String(v ?? '')
            .replace(/\u200c/g, ' ')
            .replace(/[يی]/g, 'ی')
            .replace(/[كک]/g, 'ک')
            .replace(/\s+/g, ' ')
            .toLocaleLowerCase('fa')
            .trim();
    }
    trackById(index: number, item: any): string | number {
        return item?.id ?? index;
    }

    trackByIndex(index: number): number {
        return index;
    }

    applyFilter(event: Record<string, any> | null) {
        this.searchCriteria = {
            name: String(event?.['name'] ?? '').trim(),
            purpose: String(event?.['purpose'] ?? '').trim(),
            typeId: String(event?.['typeId'] ?? '').trim(),
            unit: String(event?.['unit'] ?? '').trim(),
            post: String(event?.['post'] ?? '').trim(),
        };
        this.updateFiltered();
    }
    resetFilter() {
        this.searchCriteria = {};
        this.query = '';
        this.updateFiltered();
    }
    updateFiltered() {
        const c = this.searchCriteria;
        const qName = this.normalizeFa(c.name);
        const qPurpose = this.normalizeFa(c.purpose);
        const qUnit = this.normalizeFa(c.unit);
        const qPost = this.normalizeFa(c.post);
        const qType = c.typeId ?? '';
        const qLegacy = this.normalizeFa(this.query);

        const rows = this.rows.filter((r) => {
            if (qLegacy) {
                const hay = this.normalizeFa(
                    `${r.name} ${r.description} ${r.purpose} ${r.startUnit ?? ''} ${r.startPost ?? ''} ${r.unitTitles ?? ''} ${r.postTitles ?? ''} ${this.typeTitle(r.typeId)}`,
                );
                if (!hay.includes(qLegacy)) return false;
            }
            if (qName && !this.normalizeFa(`${r.name} ${r.description}`).includes(qName)) return false;
            if (qPurpose && !this.normalizeFa(r.purpose).includes(qPurpose)) return false;
            if (qType) {
                if (qType === '__general__' ? r.typeId !== null : r.typeId !== qType) return false;
            }
            if (qUnit && !this.normalizeFa(`${r.startUnit ?? ''} ${r.unitTitles ?? ''}`).includes(qUnit))
                return false;
            if (qPost && !this.normalizeFa(`${r.startPost ?? ''} ${r.postTitles ?? ''}`).includes(qPost))
                return false;
            return true;
        });
        this.filteredRows =
            this.sort === 'name' ? [...rows].sort((a, b) => a.name.localeCompare(b.name, 'fa')) : rows;
    }
    get filtered() {
        return this.filteredRows;
    }
    get current() {
        return this.d.steps.find((s) => s.id === this.selected);
    }
    get dirty() {
        return this.screen !== 'list' && !this.historical && JSON.stringify(this.d) !== this.baseline;
    }
    @HostListener('window:beforeunload', ['$event']) unload(e: BeforeUnloadEvent) {
        if (this.dirty) e.preventDefault();
    }
    private askConfirm(
        message: string,
        onAccept: () => void,
        options?: {
            title?: string;
            acceptLabel?: string;
            severity?: 'danger' | 'primary';
            onCancel?: () => void;
        },
    ) {
        this.confirmMessage = message;
        this.confirmTitle = options?.title ?? 'تأیید عملیات';
        this.confirmAcceptLabel = options?.acceptLabel ?? 'تأیید';
        this.confirmSeverity = options?.severity ?? 'primary';
        this.confirmAction = onAccept;
        this.confirmReject = options?.onCancel ?? null;
        this.confirmVisible = true;
    }
    acceptConfirm() {
        const action = this.confirmAction;
        this.confirmVisible = false;
        this.confirmAction = null;
        this.confirmReject = null;
        action?.();
    }
    cancelConfirm() {
        const reject = this.confirmReject;
        this.confirmVisible = false;
        this.confirmAction = null;
        this.confirmReject = null;
        reject?.();
    }
    canLeave(): boolean | Promise<boolean> {
        if (this.busy) return false;
        if (!this.dirty) return true;
        return new Promise<boolean>((resolve) => {
            this.askConfirm(
                'تغییرات ذخیره نشده کنار گذاشته شوند؟',
                () => resolve(true),
                {
                    title: 'تغییرات ذخیره نشده',
                    acceptLabel: 'بله، ادامه بده',
                    severity: 'danger',
                    onCancel: () => resolve(false),
                },
            );
        });
    }
    private runWithLeaveConfirm(action: () => void) {
        if (this.busy) return;
        if (!this.dirty) {
            action();
            return;
        }
        this.askConfirm('تغییرات ذخیره نشده کنار گذاشته شوند؟', action, {
            title: 'تغییرات ذخیره نشده',
            acceptLabel: 'بله، ادامه بده',
            severity: 'danger',
        });
    }
    ngOnInit() {
        void this.load();
    }
    private message(e: unknown) {
        return apiErrorMessages(e as HttpErrorResponse)
            .map((x) => x.message)
            .join(' ');
    }
    async run(fn: () => Promise<void>) {
        if (this.busy) return;
        this.busy = true;
        this.error = '';
        this.notice = '';
        try {
            await fn();
        } catch (e) {
            this.error = this.message(e);
        } finally {
            this.busy = false;
        }
    }
    directoryError = '';
    private toOAuthTreeNodes(items: any[]): TreeNode[] {
        const byId = new Map<string, TreeNode>();
        const roots: TreeNode[] = [];
        for (const u of items ?? []) {
            const id = Number(u?.id ?? u?.organId);
            if (!Number.isFinite(id) || id <= 0) continue;
            const label = u?.title || u?.organTitle || u?.name || `واحد ${id}`;
            const node: TreeNode = {
                key: String(id),
                label,
                data: id,
                leaf: false,
                children: [],
            };
            this.nodes.set(id, node);
            byId.set(String(id), node);
        }
        for (const u of items ?? []) {
            const id = String(u?.id ?? u?.organId ?? '');
            const parentId = u?.parentId != null ? String(u.parentId) : null;
            const node = byId.get(id);
            if (!node) continue;
            if (parentId && byId.has(parentId)) {
                byId.get(parentId)!.children!.push(node);
            } else {
                roots.push(node);
            }
        }
        return roots;
    }

    private filterTreeNodes(nodes: TreeNode[], query: string): TreeNode[] {
        const q = this.normalizeFa(query);
        if (!q) return nodes;
        const out: TreeNode[] = [];
        for (const n of nodes) {
            const kids = n.children?.length ? this.filterTreeNodes(n.children, q) : [];
            if (this.normalizeFa(n.label).includes(q) || kids.length) {
                out.push({ ...n, expanded: kids.length > 0, children: kids.length ? kids : n.children });
            }
        }
        return out;
    }

    private findTreeNodeByKey(nodes: TreeNode[], key?: string): TreeNode | null {
        if (!key) return null;
        for (const n of nodes) {
            if (n.key === key) return n;
            if (n.children?.length) {
                const found = this.findTreeNodeByKey(n.children, key);
                if (found) return found;
            }
        }
        return null;
    }

    applyOrganSearch(): void {
        this.tree = this.organSearch.trim()
            ? this.filterTreeNodes(this.allTree, this.organSearch)
            : this.allTree;
    }

    async onOAuthNodeExpand(event: { node: TreeNode }) {
        const node = event?.node;
        if (!node || node.leaf || (node.children && node.children.length > 0) || !this.oauthUserService) return;
        const unitId = Number(node.data ?? node.key);
        if (!Number.isFinite(unitId) || unitId <= 0) return;
        this.organTreeLoading = true;
        try {
            const res: any = await firstValueFrom(
                this.oauthUserService.getVirtualByOrganIdAndPermissions({ id: unitId, permissionFilter: 1 }),
            );
            const list = Array.isArray(res) ? res : (res?.data ?? []);
            const children = this.toOAuthTreeNodes(list);
            node.children = children;
            node.leaf = children.length === 0;
            const original = this.findTreeNodeByKey(this.allTree, node.key);
            if (original && original !== node) {
                original.children = children;
                original.leaf = children.length === 0;
            }
        } catch {
            // ignore expand errors gracefully
        } finally {
            this.organTreeLoading = false;
        }
    }

    async load() {
        await this.run(async () => {
            const [list, directory, oauthTree] = await Promise.allSettled([
                firstValueFrom(this.api.list()),
                firstValueFrom(this.api.options()),
                this.oauthUserService ? firstValueFrom(this.oauthUserService.getVirtualOrgan()) : Promise.resolve(null),
            ]);
            if (list.status === 'rejected') throw list.reason;
            this.rows = list.value;
            this.updateFiltered();
            this.directoryError = directory.status === 'rejected' && oauthTree.status === 'rejected'
                ? this.message(directory.reason)
                : '';
            const options: Options = directory.status === 'fulfilled' ? directory.value : { units: [], types: [] };
            this.posts.clear();
            this.options = options;
            this.filters = [
                { type: 'text', name: 'name', label: 'نام الگو', column: '4' },
                { type: 'text', name: 'purpose', label: 'هدف گردش کار', column: '4' },
                {
                    type: 'dropdown',
                    name: 'typeId',
                    label: 'نوع وام',
                    column: '4',
                    filter: true,
                    selectOptions: [
                        { label: 'همه انواع وام', value: '' },
                        { label: 'عمومی', value: '__general__' },
                        ...this.options.types.map((t) => ({ label: t.title, value: t.id })),
                    ],
                },
                { type: 'text', name: 'unit', label: 'واحد / درخت سازمانی', column: '6' },
                { type: 'text', name: 'post', label: 'پست سازمانی', column: '6' },
            ];
            this.nodes = new Map();

            const oauthRaw = oauthTree.status === 'fulfilled' ? oauthTree.value : null;
            const oauthList = Array.isArray(oauthRaw) ? oauthRaw : (oauthRaw?.data ?? []);
            if (oauthList.length) {
                this.allTree = this.toOAuthTreeNodes(oauthList);
                this.tree = this.allTree;
                return;
            }

            this.nodes = new Map(
                options.units.map((u) => [
                    u.id,
                    { key: String(u.id), label: u.title, data: u.id, children: [] },
                ]),
            );
            this.tree = [];
            for (const unit of options.units) {
                const node = this.nodes.get(unit.id)!;
                const parent = this.nodes.get(unit.parentId!);
                if (parent) parent.children!.push(node);
                else this.tree.push(node);
            }
        });
    }
    list() {
        this.runWithLeaveConfirm(() => {
            this.screen = 'list';
            this.history = null;
            this.copyName = '';
            void this.load();
        });
    }
    create() {
        this.d = empty();
        this.id = crypto.randomUUID();
        this.base = null;
        this.startPostIds = [];
        this.selected = '';
        this.baseline = JSON.stringify(this.d);
        this.screen = 'editor';
        this.historical = false;
        this.history = null;
        this.bindings = [];
        this.validation = null;
        this.error = '';
        this.notice = '';
    }
    open(id: string) {
        this.runWithLeaveConfirm(() => {
            void this.run(async () => this.use(await firstValueFrom(this.api.read(id))));
        });
    }
    use(row: Snapshot, historical = false) {
        this.base = row;
        this.id = row.id;
        this.d = JSON.parse(JSON.stringify(row.definition));
        this.startPostIds = this.d.steps[0]?.postId ? [this.d.steps[0].postId] : [];
        this.baseline = JSON.stringify(this.d);
        this.historical = historical;
        this.screen = historical ? 'preview' : 'editor';
        this.selected = this.d.steps.find((s) => s.id === this.selected)?.id || this.d.steps[0]?.id || '';
        this.history = null;
        this.copyName = '';
        this.bindings = row.validation.bindings;
        this.validation = row.validation.messages;
        this.ensurePosts(this.current?.unitId);
    }
    step(index = this.d.steps.length, source?: Step) {
        const s: Step = source
            ? { ...source, id: crypto.randomUUID() }
            : {
                  id: crypto.randomUUID(),
                  title: '',
                  unitId: null,
                  postId: null,
                  action: index === 0 ? 'initiate' : 'approve',
                  reject: false,
                  returnToStart: false,
                  signature: false,
                  notes: '',
                  next: null,
              };
        this.d.steps.splice(index, 0, s);
        this.select(s);
        this.changed();
    }
    changed() {
        ordered(this.d.steps);
        this.validation = null;
        this.notice = '';
    }
    select(s: Step) {
        this.selected = s.id;
        this.ensurePosts(s.unitId);
    }
    move(from: number, to: number) {
        if (from < 0 || to < 0 || to >= this.d.steps.length || from === to) return;
        const [s] = this.d.steps.splice(from, 1);
        this.d.steps.splice(to, 0, s);
        this.changed();
    }
    drop(i: number) {
        this.move(
            this.d.steps.findIndex((s) => s.id === this.dragging),
            i,
        );
        this.dragging = '';
    }
    remove(i: number) {
        this.askConfirm(
            'این مرحله از پیش‌نویس حذف شود؟',
            () => {
                this.d.steps.splice(i, 1);
                this.selected = this.d.steps[Math.min(i, this.d.steps.length - 1)]?.id || '';
                this.ensurePosts(this.current?.unitId);
                this.changed();
            },
            { title: 'حذف مرحله', acceptLabel: 'حذف مرحله', severity: 'danger' },
        );
    }
    unit(s: Step, node: TreeNode | null) {
        const id = node?.data ?? (node?.key ? Number(node.key) : null);
        s.unitId = typeof id === 'number' && Number.isFinite(id) ? id : null;
        (s as any).unitTitle = node?.label ?? null;
        s.postId = null;
        (s as any).postTitle = null;
        if (this.d.steps.indexOf(s) === 0) {
            this.startPostIds = [];
        }
        this.changed();
        this.ensurePosts(s.unitId);
    }
    onStartPostsSelected(s: Step): void {
        const ids = Array.isArray(this.startPostIds) ? this.startPostIds : [];
        const unitPosts = this.posts.get(s.unitId!) ?? [];
        s.postId = ids[0] ?? null;
        (s as any).postTitle = s.postId ? (unitPosts.find((x) => x.id === s.postId)?.title ?? null) : null;
        this.changed();
    }
    onPostSelected(s: Step): void {
        const p = this.posts.get(s.unitId!)?.find((x) => x.id === s.postId);
        (s as any).postTitle = p?.title ?? null;
        this.changed();
    }
    async ensurePosts(id?: number | null) {
        if (!id || this.posts.has(id) || this.loadingPosts.has(id)) return;
        this.loadingPosts.add(id);
        try {
            let loaded: Post[] = [];
            if (this.oauthUserService) {
                try {
                    const rows: any = await firstValueFrom(this.oauthUserService.getOrganPosts(String(id)));
                    loaded = (Array.isArray(rows) ? rows : [])
                        .map((p: any, idx: number) => ({
                            id: Number(p?.id ?? 0) || 91000 + idx,
                            title: p?.Title || p?.title || p?.name || `پست ${idx + 1}`,
                            priority: p?.priority ?? idx + 1,
                        }))
                        .filter((p) => p.id > 0);
                } catch {
                    loaded = [];
                }
            } else {
                try {
                    loaded = await firstValueFrom(this.api.posts(id));
                } catch {
                    loaded = [];
                }
            }
            if (!loaded.length) {
                loaded = [...this.fallbackPosts];
            }
            this.posts.set(id, loaded);
        } catch {
            this.posts.set(id, [...this.fallbackPosts]);
        } finally {
            this.loadingPosts.delete(id);
        }
    }
    binding(s: Step) {
        const b = this.bindings.find((x) => x.stepId === s.id),
            saved = this.base?.definition.steps.find((x) => x.id === s.id);
        const snapshot = saved?.unitId === s.unitId && saved?.postId === s.postId ? b : null;
        if (this.historical && snapshot)
            return { unit: snapshot.unitTitle, post: snapshot.postTitle, priority: snapshot.priority };
        const post = this.posts.get(s.unitId!)?.find((x) => x.id === s.postId);
        return {
            unit: this.nodes.get(s.unitId!)?.label ?? snapshot?.unitTitle,
            post: post?.title ?? snapshot?.postTitle,
            priority: post?.priority ?? snapshot?.priority,
        };
    }
    typeTitle(id: string | null) {
        return this.options.types.find((t) => t.id === id)?.title || 'عمومی';
    }
    actionLabel(s: Step) {
        return this.actions.find((a) => a.value === s.action)?.label;
    }
    async save() {
        await this.run(async () => {
            const dto = structuredClone(this.d);
            let result: Snapshot & { createdCount?: number; createdIds?: string[] };
            if (this.base) {
                result = await firstValueFrom(this.api.edit(this.id, this.base, dto));
            } else {
                const startUnitId = this.d.steps[0]?.unitId;
                const unitPosts = startUnitId ? (this.posts.get(startUnitId) ?? []) : [];
                const startPostTitles: Record<string, string> = {};
                for (const pid of this.startPostIds) {
                    const found = unitPosts.find((p) => p.id === pid);
                    if (found?.title) startPostTitles[String(pid)] = found.title;
                }
                result = await firstValueFrom(
                    this.api.create(this.id, dto, this.startPostIds, startPostTitles),
                );
            }
            this.use(result);
            const verified = await firstValueFrom(this.api.at(result.id, result));
            this.use(verified);
            this.notice =
                result.createdCount && result.createdCount > 1
                    ? `${result.createdCount} الگو برای پست‌های انتخاب‌شده مرحله اول با موفقیت ایجاد شد.`
                    : 'پیش‌نویس ذخیره و از سرور بازخوانی شد.';
        });
    }
    validate() {
        void this.run(async () => {
            const v = await firstValueFrom(this.api.validate(this.d));
            this.validation = v.messages;
            if (!v.messages.length) this.notice = 'ساختار و مراجع سازمانی معتبرند.';
        });
    }
    versions() {
        void this.run(async () => {
            this.history = await firstValueFrom(this.api.history(this.id));
        });
    }
    showRevision(r: Revision) {
        this.runWithLeaveConfirm(() => {
            void this.run(async () => this.use(await firstValueFrom(this.api.at(this.id, r)), true));
        });
    }
    newVersion() {
        if (!this.base || this.dirty) return;
        this.askConfirm(
            'نسخه جدیدی از آخرین پیش‌نویس ایجاد شود؟',
            () => {
                void this.run(async () => this.use(await firstValueFrom(this.api.version(this.base!))));
            },
            { title: 'ایجاد نسخه جدید', acceptLabel: 'ایجاد نسخه' },
        );
    }
    copy() {
        if (!this.base || !this.copyName.trim() || this.dirty) return;
        void this.run(async () =>
            this.use(
                await firstValueFrom(this.api.copy(crypto.randomUUID(), this.base!, this.copyName.trim())),
            ),
        );
    }
}

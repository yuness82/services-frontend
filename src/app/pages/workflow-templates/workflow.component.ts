import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TreeNode } from 'primeng/api';
import { OrganTreeModule } from '../../components/organ-tree/organ-tree.module';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { LoanAdministrationNavComponent } from '../../shared/loan-administration-nav.component';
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
    policyVersionId: null,
    steps: [],
});
@Component({
    standalone: true,
    imports: [CommonModule, FormsModule, OrganTreeModule, ReferenceUiModule, LoanAdministrationNavComponent],
    templateUrl: './workflow.component.html',
    styleUrls: ['./workflow.component.scss'],
})
export class WorkflowComponent implements OnInit {
    constructor(private api: WorkflowClient) {}
    rows: Summary[] = [];
    options: Options = { units: [], types: [], policies: [] };
    tree: TreeNode[] = [];
    nodes = new Map<number, TreeNode>();
    posts = new Map<number, Post[]>();
    loadingPosts = new Set<number>();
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
    sort: 'date' | 'name' = 'date';
    copyName = '';
    private readonly dates = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'short', timeStyle: 'short' });
    formatDate(iso: string) {
        return this.dates.format(new Date(iso));
    }
    filters: IFormStructure[] = [
        { type: 'text', name: 'search', label: 'نام، هدف یا واحد آغاز', column: '12' },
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
    get filtered() {
        const q = this.query.trim().toLocaleLowerCase('fa');
        const rows = this.rows.filter((r) =>
            [r.name, r.description, r.purpose, r.startUnit].join(' ').toLocaleLowerCase('fa').includes(q),
        );
        return this.sort === 'name' ? rows.sort((a, b) => a.name.localeCompare(b.name, 'fa')) : rows;
    }
    get current() {
        return this.d.steps.find((s) => s.id === this.selected);
    }
    get policies() {
        return this.options.policies.filter((p) => p.typeId === this.d.typeId);
    }
    get dirty() {
        return this.screen !== 'list' && !this.historical && JSON.stringify(this.d) !== this.baseline;
    }
    @HostListener('window:beforeunload', ['$event']) unload(e: BeforeUnloadEvent) {
        if (this.dirty) e.preventDefault();
    }
    canLeave() {
        return !this.busy && (!this.dirty || window.confirm('تغییرات ذخیره نشده کنار گذاشته شوند؟'));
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
    async load() {
        await this.run(async () => {
            const [list, directory] = await Promise.allSettled([
                firstValueFrom(this.api.list()),
                firstValueFrom(this.api.options()),
            ]);
            if (list.status === 'rejected') throw list.reason;
            this.rows = list.value;
            this.directoryError = directory.status === 'rejected' ? this.message(directory.reason) : '';
            const options: Options = directory.status === 'fulfilled' ? directory.value : {units:[],types:[],policies:[]};
            this.posts.clear();
            this.options = options;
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
        if (this.canLeave()) {
            this.screen = 'list';
            this.history = null;
            this.copyName = '';
            void this.load();
        }
    }
    create() {
        this.d = empty();
        this.id = crypto.randomUUID();
        this.base = null;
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
    async open(id: string) {
        if (!this.canLeave()) return;
        await this.run(async () => this.use(await firstValueFrom(this.api.read(id))));
    }
    use(row: Snapshot, historical = false) {
        this.base = row;
        this.id = row.id;
        this.d = JSON.parse(JSON.stringify(row.definition));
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
        if (!window.confirm('این مرحله از پیش‌نویس حذف شود؟')) return;
        this.d.steps.splice(i, 1);
        this.selected = this.d.steps[Math.min(i, this.d.steps.length - 1)]?.id || '';
        this.ensurePosts(this.current?.unitId);
        this.changed();
    }
    unit(s: Step, node: TreeNode | null) {
        s.unitId = node?.data ?? null;
        s.postId = null;
        this.changed();
        this.ensurePosts(s.unitId);
    }
    async ensurePosts(id?: number | null) {
        if (!id || this.posts.has(id) || this.loadingPosts.has(id)) return;
        this.loadingPosts.add(id);
        try {
            this.posts.set(id, await firstValueFrom(this.api.posts(id)));
        } catch (e) {
            this.error = this.message(e);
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
            const result = await firstValueFrom(
                this.base ? this.api.edit(this.id, this.base, dto) : this.api.create(this.id, dto),
            );
            this.use(result);
            const verified = await firstValueFrom(this.api.at(result.id, result));
            this.use(verified);
            this.notice = 'پیش‌نویس ذخیره و از سرور بازخوانی شد.';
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
        if (this.canLeave())
            void this.run(async () => this.use(await firstValueFrom(this.api.at(this.id, r)), true));
    }
    newVersion() {
        if (!this.base || this.dirty || !window.confirm('نسخه جدیدی از آخرین پیش‌نویس ایجاد شود؟')) return;
        void this.run(async () => this.use(await firstValueFrom(this.api.version(this.base!))));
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

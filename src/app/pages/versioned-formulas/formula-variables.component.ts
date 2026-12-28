import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { DynamicTableModule } from '@/components/table/dynamic-table.module';
import { ReferenceUiModule } from '@/shared/reference-ui.module';
import { VariablesService } from '../formula-management/variables/variables.service';

@Component({
    selector: 'loan-formula-variables',
    standalone: true,
    imports: [CommonModule, FormsModule, ReferenceUiModule, DynamicTableModule, DialogModule],
    template: `
        <section aria-label="مدیریت متغیرهای فرمول" dir="rtl">
            <div class="admin-toolbar">
                <h2>متغیرهای فرمول</h2>
                <div class="workspace-actions">
                    <input
                        pInputText
                        type="search"
                        [(ngModel)]="search"
                        (keyup.enter)="load(1)"
                        placeholder="جستجو با عنوان یا توکن..."
                        style="width: 15rem"
                    />
                    <button pButton type="button" icon="pi pi-search" class="p-button-outlined" (click)="load(1)" [disabled]="busy">
                        جستجو
                    </button>
                    <button pButton type="button" icon="pi pi-plus" class="admin-primary" (click)="openNew()" [disabled]="busy">
                        متغیر جدید
                    </button>
                </div>
            </div>

            <p *ngIf="error" role="alert" class="workspace-alert">{{ error }}</p>

            <div class="admin-table-wrap">
                <aja-dynamic-table
                    [tableData]="items"
                    [cols]="[
                        { title: 'عنوان متغیر' },
                        { title: 'توکن (کد)' },
                        { title: 'منشأ' },
                        { title: 'مقدار ثابت' },
                        { title: 'عملیات' }
                    ]"
                    [total]="total"
                    [loading]="loading"
                    [paginator]="true"
                    [rows]="limit"
                    [rowsPerPageOptions]="[10, 20, 50, 100]"
                    [lazy]="true"
                    [lazyLoadOnInit]="false"
                    [restoreQueryParams]="false"
                    [rowTemplate]="varRow"
                    (onLazyLoad)="onPage($event)"
                    emptyMessage="متغیری یافت نشد."
                    caption="فهرست متغیرهای فرمول (Memory)"
                ></aja-dynamic-table>
            </div>

            <ng-template #varRow let-v>
                <td data-label="عنوان متغیر"><strong>{{ v.title }}</strong></td>
                <td data-label="توکن (کد)"><bdi dir="ltr">{{ v.token }}</bdi></td>
                <td data-label="منشأ">{{ originLabel(v.origin) }}</td>
                <td data-label="مقدار ثابت"><bdi dir="ltr">{{ v.value ?? '—' }}</bdi></td>
                <td data-label="عملیات">
                    <div class="workspace-actions">
                        <button pButton type="button" icon="pi pi-pencil" class="p-button-sm" (click)="openEdit(v)" [disabled]="busy">
                            ویرایش
                        </button>
                        <button pButton type="button" icon="pi pi-trash" class="p-button-sm p-button-outlined p-button-danger" (click)="remove(v)" [disabled]="busy">
                            حذف
                        </button>
                    </div>
                </td>
            </ng-template>

            <p-dialog
                [(visible)]="dialogVisible"
                [modal]="true"
                [dismissableMask]="true"
                [draggable]="false"
                [resizable]="false"
                [style]="{ width: 'min(94vw, 34rem)' }"
                [header]="editingId ? 'ویرایش متغیر' : 'ایجاد متغیر جدید'"
            >
                <div class="admin-form-grid" dir="rtl" style="padding-top: 0.5rem">
                    <label>
                        <span class="field-label">عنوان متغیر <span class="required-star" aria-hidden="true">*</span></span>
                        <input pInputText [(ngModel)]="form.title" placeholder="مثلاً حقوق پایه" [disabled]="busy" />
                    </label>
                    <label>
                        <span class="field-label">توکن (نام انگلیسی) <span class="required-star" aria-hidden="true">*</span></span>
                        <input pInputText [(ngModel)]="form.token" dir="ltr" placeholder="مثلاً baseSalary" [disabled]="busy" />
                    </label>
                    <label>
                        <span class="field-label">منشأ <span class="required-star" aria-hidden="true">*</span></span>
                        <p-dropdown
                            [(ngModel)]="form.origin"
                            [options]="originOptions"
                            optionLabel="label"
                            optionValue="value"
                            [autoDisplayFirst]="false"
                            [disabled]="busy"
                            placeholder="انتخاب کنید"
                            [style]="{ width: '100%' }"
                            appendTo="body"
                        ></p-dropdown>
                    </label>
                    <label>
                        <span>مقدار ثابت (اختیاری)</span>
                        <input pInputText type="number" [(ngModel)]="form.value" dir="ltr" placeholder="اختیاری" [disabled]="busy" />
                    </label>
                </div>
                <ng-template pTemplate="footer">
                    <div class="workspace-actions" dir="rtl">
                        <button pButton type="button" icon="pi pi-save" class="admin-primary" (click)="save()" [disabled]="busy || !validForm()">
                            ذخیره
                        </button>
                        <button pButton type="button" class="p-button-outlined p-button-secondary" (click)="dialogVisible = false" [disabled]="busy">
                            انصراف
                        </button>
                    </div>
                </ng-template>
            </p-dialog>
        </section>
    `,
})
export class FormulaVariablesComponent implements OnInit {
    @Output() changed = new EventEmitter<void>();

    items: any[] = [];
    total = 0;
    page = 1;
    limit = 10;
    search = '';
    loading = false;
    busy = false;
    error = '';
    readonly originOptions = [
        { label: 'سیستم وام', value: 'internal' },
        { label: 'منابع انسانی و حقوق', value: 'hr-payroll' },
    ];
    typeOptions: { id: number; name: string }[] = [];
    memoryTypeId: number | null = null;

    dialogVisible = false;
    editingId: number | null = null;
    form: { title: string; token: string; typeId: number | null; origin: 'internal' | 'hr-payroll'; value: number | null } = {
        title: '',
        token: '',
        typeId: null,
        origin: 'internal',
        value: null,
    };

    constructor(
        private variablesService: VariablesService,
        private baseInfoItemService: BaseInfoItemService,
    ) {}

    ngOnInit() {
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.variableType).subscribe({
            next: (res: any) => {
                this.typeOptions = Array.isArray(res) ? res : [];
                const mem = this.typeOptions.find((t) => /memory|حافظه/i.test(String(t.name)));
                this.memoryTypeId = mem?.id ?? null;
                this.load(1);
            },
            error: () => {
                this.typeOptions = [];
                this.load(1);
            },
        });
    }

    onPage(event: any) {
        const rows = Number(event?.rows) || this.limit;
        const first = Number(event?.first) || 0;
        this.limit = rows;
        this.load(Math.floor(first / rows) + 1);
    }

    load(page = this.page) {
        this.page = page;
        this.loading = true;
        this.error = '';
        const q = this.search.trim();
        this.variablesService
            .getAllVariables({
                page: this.page,
                limit: this.limit,
                ...(this.memoryTypeId !== null ? { typeId: this.memoryTypeId } : {}),
                ...(q ? { title: q } : {}),
            })
            .subscribe({
                next: (res: any) => {
                    this.items = res?.data ?? [];
                    this.total = res?.total ?? this.items.length;
                    this.loading = false;
                },
                error: () => {
                    this.loading = false;
                    this.error = 'خطا در دریافت فهرست متغیرها.';
                },
            });
    }

    originLabel(origin?: string): string {
        return origin === 'hr-payroll' ? 'منابع انسانی و حقوق' : 'سیستم وام';
    }

    openNew() {
        this.editingId = null;
        this.form = { title: '', token: '', typeId: this.memoryTypeId, origin: 'internal', value: null };
        this.dialogVisible = true;
    }

    openEdit(v: any) {
        this.editingId = v.id;
        this.form = {
            title: v.title ?? '',
            token: v.token ?? '',
            typeId: v.typeId ?? v.type?.id ?? this.memoryTypeId,
            origin: v.origin === 'hr-payroll' ? 'hr-payroll' : 'internal',
            value: v.value ?? null,
        };
        this.dialogVisible = true;
    }

    validForm(): boolean {
        return !!this.form.title?.trim() && !!this.form.token?.trim() && (this.form.typeId ?? this.memoryTypeId) !== null;
    }

    save() {
        if (!this.validForm() || this.busy) return;
        this.busy = true;
        const payload: any = {
            title: this.form.title.trim(),
            token: this.form.token.trim(),
            typeId: Number(this.form.typeId ?? this.memoryTypeId),
            origin: this.form.origin,
            ...(this.form.value !== null && this.form.value !== undefined && String(this.form.value) !== ''
                ? { value: Number(this.form.value) }
                : {}),
        };
        const req = this.editingId
            ? this.variablesService.editVariables(this.editingId, payload)
            : this.variablesService.newVariables(payload);
        req.subscribe({
            next: () => {
                this.busy = false;
                this.dialogVisible = false;
                this.load(this.page);
                this.changed.emit();
            },
            error: () => {
                this.busy = false;
                this.error = 'خطا در ذخیره متغیر؛ اگر متغیر در فرمولی استفاده شده باشد، تغییر توکن یا نوع مجاز نیست.';
            },
        });
    }

    remove(v: any) {
        if (this.busy || !window.confirm(`متغیر «${v.title}» حذف شود؟`)) return;
        this.busy = true;
        this.variablesService.deleteVariables(v.id).subscribe({
            next: () => {
                this.busy = false;
                this.load(this.page);
                this.changed.emit();
            },
            error: () => {
                this.busy = false;
                this.error = 'خطا در ذخیره متغیر؛ اگر متغیر در فرمولی استفاده شده باشد، تغییر توکن یا نوع مجاز نیست.';
            },
        });
    }
}

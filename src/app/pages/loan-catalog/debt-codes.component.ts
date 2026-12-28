import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BehaviorSubject, catchError, map, of, startWith, switchMap } from 'rxjs';
import { InputTextModule } from 'primeng/inputtext';
import { CatalogClient } from './catalog.client';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { LoanAdministrationNavComponent } from '../../shared/loan-administration-nav.component';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { IFormStructure } from '../../components/dynamic-filter/form.type';
import { apiErrorMessages } from '../../foundation/http/api-error';

@Component({
    standalone: true,
    imports: [CommonModule, FormsModule, InputTextModule, PageFrameComponent, LoanAdministrationNavComponent, ReferenceUiModule],
    styleUrls: ['../../foundation/ui/application-workspace.scss', '../../foundation/ui/admin-workspace.scss'],
    template: `<ng-container *ngIf="state$ | async as state"
        ><loan-page-frame
            title="کدهای بدهی"
            description="مرجع انتخاب و ایجاد کد بدهی برای اتصال به انواع وام"
            [error]="state.error"
            [loading]="state.loading"
        >
            <div dir="rtl" class="application-workspace admin-workspace">
                <loan-administration-nav></loan-administration-nav>
                <div class="admin-toolbar">
                    <p>کدهای بدهی ثبت‌شده با مرجع سند پشتیبان، در تعریف انواع وام قابل انتخاب هستند و پس از ثبت تغییر نمی‌کنند.</p>
                    <div class="workspace-actions">
                        <button
                            pButton
                            type="button"
                            icon="pi pi-plus"
                            label="ایجاد کد بدهی"
                            class="admin-primary"
                            [disabled]="state.loading || saving"
                            (click)="startCreate()"
                        ></button>
                        <button
                            pButton
                            type="button"
                            icon="pi pi-refresh"
                            label="بازخوانی کدها"
                            class="p-button-outlined"
                            [disabled]="state.loading || saving"
                            (click)="refresh()"
                        ></button>
                    </div>
                </div>

                <section *ngIf="creating" class="admin-editor" aria-label="فرم ایجاد کد بدهی">
                    <h2>ایجاد کد بدهی جدید</h2>
                    <p class="workspace-hint">کد بدهی پس از ثبت دائمی است و قابل ویرایش یا حذف نخواهد بود.</p>
                    <p *ngIf="formError" class="workspace-alert" role="alert">{{ formError }}</p>
                    <form #debtForm="ngForm" (ngSubmit)="save(debtForm.valid === true)">
                        <div class="admin-form-grid">
                            <label for="debt-code-input">
                                کد بدهی *
                                <input
                                    pInputText
                                    id="debt-code-input"
                                    name="code"
                                    [(ngModel)]="fields.code"
                                    required
                                    maxlength="100"
                                    [disabled]="saving"
                                    placeholder="مثلاً: 110205"
                                />
                            </label>
                            <label for="debt-title-input">
                                عنوان کد بدهی *
                                <input
                                    pInputText
                                    id="debt-title-input"
                                    name="title"
                                    [(ngModel)]="fields.title"
                                    required
                                    maxlength="200"
                                    [disabled]="saving"
                                    placeholder="مثلاً: بدهی وام ضروری کارکنان"
                                />
                            </label>
                            <label for="debt-evidence-input">
                                مرجع سند پشتیبان / مصوبه *
                                <input
                                    pInputText
                                    id="debt-evidence-input"
                                    name="evidenceRef"
                                    [(ngModel)]="fields.evidenceRef"
                                    required
                                    maxlength="256"
                                    [disabled]="saving"
                                    placeholder="مثلاً: مصوبه-۱۴۰۴-۱۲"
                                />
                            </label>
                            <label for="debt-external-input">
                                مرجع خارجی (اختیاری)
                                <input
                                    pInputText
                                    id="debt-external-input"
                                    name="externalRef"
                                    [(ngModel)]="fields.externalRef"
                                    maxlength="256"
                                    [disabled]="saving"
                                    placeholder="در صورت خالی بودن خودکار ساخته می‌شود"
                                />
                            </label>
                        </div>
                        <div class="workspace-actions" style="margin-top: 1.25rem;">
                            <button
                                pButton
                                type="submit"
                                icon="pi pi-check"
                                class="admin-primary"
                                [label]="saving ? 'در حال ثبت...' : 'ثبت کد بدهی'"
                                [disabled]="saving"
                            ></button>
                            <button
                                pButton
                                type="button"
                                icon="pi pi-times"
                                label="انصراف"
                                class="p-button-outlined"
                                [disabled]="saving"
                                (click)="cancelCreate()"
                            ></button>
                        </div>
                    </form>
                </section>

                <p *ngIf="successMessage" class="next-task" role="status">
                    <i class="pi pi-check-circle" aria-hidden="true"></i>
                    <span>{{ successMessage }}</span>
                </p>

                <aja-dynamic-filter
                    pageTitle="جستجوی کد بدهی"
                    [formOptions]="filters"
                    [toggleable]="false"
                    (onFilterForm)="search = $event.search || ''"
                    (onFormReset)="search = ''"
                ></aja-dynamic-filter>
                <aja-dynamic-table
                    *ngIf="!state.error && !state.loading"
                    [cols]="columns"
                    [tableData]="visible(state.rows)"
                    [total]="visible(state.rows).length"
                    [lazy]="false"
                    [restoreQueryParams]="false"
                    [rows]="10"
                    [rowsPerPageOptions]="[10, 20, 50, 100]"
                    emptyMessage="کد بدهی مطابق جستجو یافت نشد."
                ></aja-dynamic-table>
            </div>
        </loan-page-frame
    ></ng-container>`,
})
export class DebtCodesComponent {
    private readonly catalog = inject(CatalogClient);
    private readonly trigger = new BehaviorSubject(0);
    search = '';
    creating = false;
    saving = false;
    formError = '';
    successMessage = '';
    fields = { code: '', title: '', evidenceRef: '', externalRef: '' };
    readonly filters: IFormStructure[] = [
        { type: 'text', name: 'search', label: 'کد یا عنوان', column: '12' },
    ];
    readonly columns = [
        { title: 'کد بدهی', field: 'code' },
        { title: 'عنوان', field: 'title' },
        { title: 'مرجع سند', field: 'evidenceRef' },
        { title: 'شناسه مرجع', field: 'ref' },
    ];
    readonly state$ = this.trigger.pipe(
        switchMap(() =>
            this.catalog.debts().pipe(
                map((rows) => ({ rows, loading: false, error: '' })),
                catchError((e) =>
                    of({
                        rows: [],
                        loading: false,
                        error: apiErrorMessages(e)
                            .map((m) => m.message)
                            .join(' '),
                    }),
                ),
                startWith({ rows: [], loading: true, error: '' }),
            ),
        ),
    );
    startCreate() {
        this.creating = true;
        this.formError = '';
        this.successMessage = '';
        this.fields = { code: '', title: '', evidenceRef: '', externalRef: '' };
    }
    cancelCreate() {
        this.creating = false;
        this.formError = '';
    }
    save(valid: boolean) {
        this.formError = '';
        this.successMessage = '';
        const code = this.fields.code.trim();
        const title = this.fields.title.trim();
        const evidenceRef = this.fields.evidenceRef.trim();
        const externalRef = this.fields.externalRef.trim();
        if (!valid || !code || !title || !evidenceRef) {
            this.formError = 'وارد کردن کد بدهی، عنوان و مرجع سند پشتیبان الزامی است.';
            return;
        }
        this.saving = true;
        this.catalog
            .createDebtCode({
                code,
                title,
                evidenceRef,
                ...(externalRef ? { externalRef } : {}),
            })
            .subscribe({
                next: (created) => {
                    this.saving = false;
                    this.creating = false;
                    this.successMessage = `کد بدهی «${created.code} — ${created.title}» با موفقیت ثبت شد.`;
                    this.refresh();
                },
                error: (e) => {
                    this.saving = false;
                    this.formError = apiErrorMessages(e)
                        .map((m) => m.message)
                        .join(' ') || 'ثبت کد بدهی با خطا مواجه شد.';
                },
            });
    }
    visible(rows: { code: string; title: string; evidenceRef?: string; ref?: string }[]) {
        const query = this.search.trim().toLocaleLowerCase('fa');
        return !query
            ? rows
            : rows.filter((row) =>
                  `${row.code} ${row.title} ${row.evidenceRef ?? ''} ${row.ref ?? ''}`
                      .toLocaleLowerCase('fa')
                      .includes(query),
              );
    }
    refresh() {
        this.trigger.next(this.trigger.value + 1);
    }
}

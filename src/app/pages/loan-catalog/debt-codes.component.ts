import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { BehaviorSubject, catchError, map, of, startWith, switchMap } from 'rxjs';
import { CatalogClient } from './catalog.client';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { LoanAdministrationNavComponent } from '../../shared/loan-administration-nav.component';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { IFormStructure } from '../../components/dynamic-filter/form.type';
import { apiErrorMessages } from '../../foundation/http/api-error';

@Component({
    standalone: true,
    imports: [CommonModule, PageFrameComponent, LoanAdministrationNavComponent, ReferenceUiModule],
    template: `<ng-container *ngIf="state$ | async as state"
        ><loan-page-frame
            title="کدهای بدهی"
            description="مرجع انتخاب کد بدهی هنگام تعریف نوع وام"
            [error]="state.error"
            [loading]="state.loading"
        >
            <loan-administration-nav></loan-administration-nav>
            <button
                pButton
                type="button"
                icon="pi pi-refresh"
                label="بازخوانی کدها"
                class="p-button-outlined"
                [disabled]="state.loading"
                (click)="refresh()"
            ></button>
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
                [rows]="20"
                emptyMessage="کد بدهی مطابق جستجو یافت نشد."
            ></aja-dynamic-table> </loan-page-frame
    ></ng-container>`,
})
export class DebtCodesComponent {
    private readonly catalog = inject(CatalogClient);
    private readonly trigger = new BehaviorSubject(0);
    search = '';
    readonly filters: IFormStructure[] = [
        { type: 'text', name: 'search', label: 'کد یا عنوان', column: '12' },
    ];
    readonly columns = [
        { title: 'کد بدهی', field: 'code' },
        { title: 'عنوان', field: 'title' },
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
    visible(rows: { code: string; title: string }[]) {
        const query = this.search.trim().toLocaleLowerCase('fa');
        return !query
            ? rows
            : rows.filter((row) => (row.code + ' ' + row.title).toLocaleLowerCase('fa').includes(query));
    }
    refresh() {
        this.trigger.next(this.trigger.value + 1);
    }
}

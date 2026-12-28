import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { AccountCreditorsService } from '../../account-creditors.service';
import { IFormStructure } from '@/components/dynamic-filter/form.type';
import { Component, OnInit } from '@angular/core';
import { AccountCreditorsFilter } from '../../account-creditors-data-model';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { BaseItemId } from '@/@enums/BaseItem.enum';

@Component({
    selector: 'aja-list',
    templateUrl: './list.component.html',
})
export class AccountCreditorsListComponent implements OnInit {
    valueFilter: AccountCreditorsFilter;
    tableData: any = { data: [], total: 0 };
    loading = false;
    tablePagination: PaginationServiceHelper = new PaginationServiceHelper(() => this.fetchData(this.valueFilter));

    formOptions: IFormStructure[] = [
        {
            type: 'dropdown',
            name: 'loanTypeId',
            label: 'نوع وام',
            column: '3',
        },
        {
            type: 'text',
            name: 'personalNo',
            label: 'شماره پرسنلی',
            column: '3',
        },
    ];

    constructor(
        private accountCreditorsService: AccountCreditorsService,
        private baseInfoItemService: BaseInfoItemService,
    ) {}

    ngOnInit(): void {
        this.fetchData();
        this.loadSelectOptionsFilter(BaseItemId.loanType, 'loanTypeId');
    }

    fetchData = (data?) => {
        this.loading = true;
        this.accountCreditorsService
            .getAllAccountCreditors({
                ...(data ?? this.valueFilter),
                page: this.tablePagination.page,
                limit: this.tablePagination.limit,
                ...this.tablePagination.sort,
            })
            .subscribe({
                next: (res) => {
                    this.tableData = res;
                    this.loading = false;
                },
                error: () => {
                    this.loading = false;
                },
            });
    };

    onSortChange(): void {
        this.fetchData();
    }

    loadSelectOptionsFilter = (baseItemId: string, itemNameFilter: string) => {
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+baseItemId).subscribe((res: any) => {
            const target = this.formOptions.find((e) => e.name === itemNameFilter);
            if (target) {
                target.selectOptions = res.map((item) => ({
                    label: item.name,
                    value: item.id,
                }));
            }
        });
    };

    onFormReset(formData): void {
        this.valueFilter = undefined;
        this.fetchData(queryParamsBuilder(formData));
    }

    onFilterData(data): void {
        this.valueFilter = data;
        this.fetchData(this.valueFilter);
    }
}

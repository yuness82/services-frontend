import { RecruitmentStatusEnum } from '@/@enums/RecruitmentStatus.enum';
import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { AccountCreditorsService } from '../../account-creditors.service';
import { IFormStructure } from '@/components/dynamic-filter/form.type';
import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { AccountCreditorsFilter } from '../../account-creditors-data-model';
import { Router } from '@angular/router';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { BaseItemId } from '@/@enums/BaseItem.enum';
@Component({
    selector: 'aja-list',
    templateUrl: './list.component.html',
})
export class AccountCreditorsListComponent implements OnInit {
    valueFilter: AccountCreditorsFilter;
    tableData: any = { data: [], total: 0 };
    loading: boolean = false;
    tablePagination: PaginationServiceHelper = new PaginationServiceHelper(() => this.fetchData(this.valueFilter));
    selectedAccountCreditors: any;

    constructor(
        private AccountCreditorsService: AccountCreditorsService,
        private router: Router,
        private confirmationService: ConfirmationService,
        private messageService: MessageService,
        private baseInfoItemService: BaseInfoItemService,


    ) { }

    ngOnInit(): void {
        this.fetchData();
        this.loadSelectOptionsFilter(BaseItemId.loanType, 'loanTypeId');

    }


    perator
    actionButtons: { add: boolean; edit: boolean; remove: boolean } = {
        add: false,
        edit: false,
        remove: false,
    };

    formOptions: IFormStructure[] = [

        {
            type: 'dropdown',
            name: 'loanTypeId',
            label: 'نوع وام',
            column: '2',
        },

    ];

    fetchData = (data?) => {
        this.AccountCreditorsService
            .getAllAccountCreditors({ ...data, page: this.tablePagination.page, limit: this.tablePagination.limit, ...this.tablePagination.sort })
            .subscribe((res) => {
                this.tableData = res;
            });
    };

    onSortChange() {
        this.fetchData();
    }


    loadSelectOptionsFilter = (baseItemId: string, itemNameFilter: string) => {
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+baseItemId).subscribe((res: any) => {
            this.formOptions.filter((e) => e.name == itemNameFilter)[0].selectOptions = res.map((item) => ({
                label: item.name,
                value: item.id,
            }));
        });
    };

    get RecruitmentStatusEnum() {
        return RecruitmentStatusEnum
    }

    onFormReset(formData) {
        this.fetchData(queryParamsBuilder(formData));
    }
    onFilterData(data) {
        this.valueFilter = data;
        this.fetchData(this.valueFilter);
    }

    deleteEntity(data) {
        this.confirmationService.confirm({
            message: 'آیا از حذف این مورد مطمئن هستید؟',
            key: 'deleteDialog',
            accept: () => {
                this.AccountCreditorsService.deleteAccountCreditors(data.id).subscribe((res) => {
                    this.messageService.add({
                        severity: "success",
                        detail: " اطلاعات با موفقیت حذف گردید",
                    }), this.fetchData();
                });
                err =>
                    this.messageService.add({
                        severity: "error",
                        detail: "خطا در حذف اطلاعات",
                    })
            },
        });
    }
    handleEdit() {
        this.handleClickAddEdit(this.selectedAccountCreditors.id)
    }

    handleClickAddEdit(id: number): void {

        this.router.navigate(id == 0 ? ["account-heading", "account-creditors", "create"] : [`account-heading/account-creditors/edit/${id}`]);
    }


    onRowSelect() {
        this.actionButtons = {
            add: true,
            edit: true,
            remove: true,
        };
    }
}
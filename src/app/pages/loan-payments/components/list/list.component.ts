import { RecruitmentStatusEnum } from '@/@enums/RecruitmentStatus.enum';
import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { LoanPaymentsService } from '../../loan-payments.service';
import { IFormStructure } from '@/components/dynamic-filter/form.type';
import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { LoanPaymentsFilter } from '../../loan-payments-data-model';
import { Router } from '@angular/router';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { BaseItemId } from '@/@enums/BaseItem.enum';
@Component({
    selector: 'aja-list',
    templateUrl: './list.component.html',
})
export class LoanPaymentsListComponent implements OnInit {
    valueFilter: LoanPaymentsFilter;
    tableData: any = { data: [], total: 0 };
    loading: boolean = false;
    tablePagination: PaginationServiceHelper = new PaginationServiceHelper(() => this.fetchData(this.valueFilter));
    selectedLoanPayments: any;
    isActive: any = [{ value: true, label: 'فعال' }, { value: false, label: 'غیر فعال' }];
    isModifiedRate: any = [{ value: true, label: 'فعال' }, { value: false, label: 'غیر فعال' }];

    constructor(
        private LoanPaymentsService: LoanPaymentsService,
        private router: Router,
        private confirmationService: ConfirmationService,
        private messageService: MessageService,
        private baseInfoItemService: BaseInfoItemService,


    ) { }

    ngOnInit(): void {
        this.fetchData();
        this.loadSelectOptionsFilter(BaseItemId.requestStatus, 'loanRequestId');
        // this.loadSelectOptionsFilter(BaseItemId.paymentStatus, 'paymentStatusId');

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
            name: 'loanRequestId',
            label: 'درخواست وام ',
            column: '2',
        },

        {
            type: 'dropdown',
            name: 'paymentStatusId',
            label: 'وضعیت پرداخت ',
            column: '2',
        },


    ];

    fetchData = (data?) => {
        this.LoanPaymentsService
            .getAllLoanPayments({ ...data, page: this.tablePagination.page, limit: this.tablePagination.limit, ...this.tablePagination.sort })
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
                this.LoanPaymentsService.deleteLoanPayments(data.id).subscribe((res) => {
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
        this.handleClickAddEdit(this.selectedLoanPayments.id)
    }

    handleClickAddEdit(id: number): void {
        this.router.navigate(id == 0 ? ["loan-payments/create"] : [`loan-payments/edit/${id}`]);
    }


    onRowSelect() {
        this.actionButtons = {
            add: true,
            edit: true,
            remove: true,
        };
    }
}
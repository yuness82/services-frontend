import { BaseItemId } from '@/@enums/BaseItem.enum';
import { RecruitmentStatusEnum } from '@/@enums/RecruitmentStatus.enum';
import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { NonPaymentService } from '../../non-payment.service';
import { IFormStructure } from '@/components/dynamic-filter/form.type';
import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { NonPaymentFilter } from '../../non-payment.data-model';
import { Router } from '@angular/router';
import { PersianDatePickerComponent } from '@/components/persian-date-picker/persian-date-picker.component';
import { MaxLengthValidator } from '@angular/forms';
import { ToPersianDateModule } from '@/components/to-persian-date/to-persian-date.module';
@Component({
    selector: 'aja-list',
    templateUrl: './list.component.html',
})
export class NonPaymentListComponent implements OnInit {
    valueFilter: NonPaymentFilter;
    tableData: any = { data: [], total: 0 };
    loading: boolean = false;
    organizationOwner = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.OrganType);
    isActive: any = [{ value: true, label: 'فعال' }, { value: false, label: 'غیر فعال' }, { value: null, label: 'همه' }];
    tablePagination: PaginationServiceHelper = new PaginationServiceHelper(() => this.fetchData(this.valueFilter));
    selectedNonPayment: any;

    constructor(
        private nonPaymentService: NonPaymentService,
        private baseInfoItemService: BaseInfoItemService,
        private router: Router,
        private confirmationService: ConfirmationService,
        private messageService: MessageService,

    ) { }

    ngOnInit(): void {
        this.fetchData();
        this.loadSelectOptionsFilter(BaseItemId.loanType, 'loanTypeId');
        this.loadSelectOptionsFilter(BaseItemId.nonPaymentGroup, 'suspendGroupId');
    }


    perator
    actionButtons: { add: boolean; edit: boolean; remove: boolean } = {
        add: false,
        edit: false,
        remove: false,
    };

    formOptions: IFormStructure[] = [

        {
            type: 'number',
            name: 'personalNo',
            label: 'شماره پرسنلی',
            column: '3',
        },

        {
            type: 'dropdown',
            name: 'loanTypeId',
            label: 'نوع وام',
            column: '2',
        },

        {
            type: 'dropdown',
            name: 'suspendGroupId',
            label: 'گروه عدم پرداخت',
            column: '2',
        },


        {
            type: 'dropdown',
            name: 'isActive',
            label: 'فعال است یا خیر',
            column: '1',
            selectOptions: this.isActive,
            defaultValue: null
        },

    ];


    loadSelectOptionsFilter = (baseItemId: string, itemNameFilter: string) => {
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+baseItemId).subscribe((res: any) => {
            this.formOptions.filter((e) => e.name == itemNameFilter)[0].selectOptions = res.map((item) => ({
                label: item.name,
                value: item.id,
            }));
        });
    };

    fetchData = (data?) => {
        this.nonPaymentService
            .getAllNonPayment({ ...data, page: this.tablePagination.page, limit: this.tablePagination.limit, ...this.tablePagination.sort })
            .subscribe((res) => {
                this.tableData = res;
            });
    };
    onSortChange() {
        this.fetchData();
    }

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
                this.nonPaymentService.deleteNonPayment(data.id).subscribe((res) => {
                    this.messageService.add({
                        severity: "success",
                        detail: " اطلاعات با موفقیت حذف گردید",
                    });
                }),
                    err =>
                        this.messageService.add({
                            severity: "error",
                            detail: "خطا در ثبت اطلاعات",
                        })
            }
        })
        this.fetchData();
    }


    handleEdit() {
        this.handleClickAddEdit(this.selectedNonPayment.id)

    }

    handleClickAddEdit(id: number): void {
        this.router.navigate(id == 0 ? ["loan", "non-payment", "create"] : [`loan/non-payment/edit/${id}`]);
    }


    onRowSelect() {
        this.actionButtons = {
            add: true,
            edit: true,
            remove: true,
        };
    }
}

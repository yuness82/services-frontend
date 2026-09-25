import { BaseItemId } from '@/@enums/BaseItem.enum';
import { RecruitmentStatusEnum } from '@/@enums/RecruitmentStatus.enum';
import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { VariablesService } from '../../variables.service';
import { IFormStructure } from '@/components/dynamic-filter/form.type';
import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { variablesFilter } from '../../variables.data-model';
import { Router } from '@angular/router';
import { PersianDatePickerComponent } from '@/components/persian-date-picker/persian-date-picker.component';
import { MaxLengthValidator } from '@angular/forms';
import { ToPersianDateModule } from '@/components/to-persian-date/to-persian-date.module';
@Component({
    selector: 'aja-list',
    templateUrl: './list.component.html',
})
export class variablesListComponent implements OnInit {
    valueFilter: variablesFilter;
    tableData: any = { data: [], total: 0 };
    loading: boolean = false;
    organizationOwner = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.OrganType);
    isActive: any = [{ value: true, label: 'فعال' }, { value: false, label: 'غیر فعال' }, { value: null, label: 'همه' }];
    tablePagination: PaginationServiceHelper = new PaginationServiceHelper(() => this.fetchData(this.valueFilter));
    selectedvariables: any;

    constructor(
        private VariablesService: VariablesService,
        private baseInfoItemService: BaseInfoItemService,
        private router: Router,
        private confirmationService: ConfirmationService,
        private messageService: MessageService,

    ) { }

    ngOnInit(): void {
        this.fetchData();
        this.loadSelectOptionsFilter(BaseItemId.variableType, 'typeId');

    }


    perator
    actionButtons: { add: boolean; edit: boolean; remove: boolean } = {
        add: false,
        edit: false,
        remove: false,
    };

    formOptions: IFormStructure[] = [

        {
            type: 'text',
            name: 'title',
            label: 'نام متغییر',
            column: '2',
        },
        {
            type: 'dropdown',
            name: 'typeId',
            label: 'نوع متغییر',
            column: '2',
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
        this.VariablesService
            .getAllVariables({ ...data, page: this.tablePagination.page, limit: this.tablePagination.limit })
            .subscribe((res) => {
                this.tableData = res;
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

    handelEditFormula() {
        this.routeToEditFormula(this.selectedvariables.id)
    }

    routeToEditFormula(id: number) { 
    this.router.navigate([`formula-management/formula/edit/${id}`])// , { queryParams: {baseInfoId : this.selectedvariables.id}})
  }

    deleteEntity(data) {
        this.confirmationService.confirm({
            message: 'آیا از حذف این مورد مطمئن هستید؟',
            key: 'deleteDialog',
            accept: () => {
                this.VariablesService.deleteVariables(data.id).subscribe((res) => {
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
        this.handleClickAddEdit(this.selectedvariables.id)

    }

    handleClickAddEdit(id: number): void {
        this.router.navigate(id == 0 ? ["formula-management", "variables", "create"] : [`formula-management/variables/edit/${id}`]);
    }


    onRowSelect() {
        this.actionButtons = {
            add: true,
            edit: true,
            remove: true,
        };
    }
}

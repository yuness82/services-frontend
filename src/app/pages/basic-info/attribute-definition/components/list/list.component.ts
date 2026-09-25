import { RecruitmentStatusEnum } from '@/@enums/RecruitmentStatus.enum';
import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { AttributeDefinitionService } from '../../attribute-definition.service'; 
import { IFormStructure } from '@/components/dynamic-filter/form.type';
import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { AttributeDefinitionFilter } from '../../attribute-definition-model';
import { Router } from '@angular/router';
@Component({
    selector: 'aja-list',
    templateUrl: './list.component.html',
})
export class AttributeDefinitionListComponent implements OnInit {
    valueFilter: AttributeDefinitionFilter;
    tableData: any = { data: [], total: 0 };
    loading: boolean = false;
    tablePagination: PaginationServiceHelper = new PaginationServiceHelper(() => this.fetchData(this.valueFilter));
    selectedAttributeDefinition: any;

    constructor(
        private attributeDefinitionService: AttributeDefinitionService,
        private baseInfoItemService: BaseInfoItemService,
        private router: Router,
        private confirmationService: ConfirmationService,
        private messageService: MessageService,

    ) { }

    ngOnInit(): void {
        this.fetchData();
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
            name: 'dataType',
            label: 'نوع دیتا',
            column: '3',
        }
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
        this.attributeDefinitionService
            .getAllAttributeDefinition({ ...data, page: this.tablePagination.page, limit: this.tablePagination.limit })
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

    deleteEntity(data) {
        this.confirmationService.confirm({
            message: 'آیا از حذف این مورد مطمئن هستید؟',
            key: 'deleteDialog',
            accept: () => {
                this.attributeDefinitionService.deleteAttributeDefinition(data.id).subscribe((res) => {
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
        this.handleClickAddEdit(this.selectedAttributeDefinition.id)
        console.log("id : ", this.selectedAttributeDefinition.id);

    }

    handleClickAddEdit(id: number): void {
        this.router.navigate(id == 0 ? ["basic-info", "attribute-definition", "create"] : [`basic-info/attribute-definition/edit/${id}`]);
    }


    onRowSelect() {
        this.actionButtons = {
            add: true,
            edit: true,
            remove: true,
        };
    }
}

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


    formOptions: IFormStructure[] = [
        {
            type: 'text',
            name: 'code',
            label: 'نام انگلیسی',
            column: '3',
        },
        {
            type: 'text',
            name: 'displayName',
            label: 'نام نمایشی',
            column: '4',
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
        this.valueFilter = formData;
        this.tablePagination.resetFirst();
        this.tablePagination.setPage(1);
        this.fetchData(queryParamsBuilder(formData));
    }
    onFilterData(data) {
        this.valueFilter = data;
        this.tablePagination.resetFirst();
        this.tablePagination.setPage(1);
        this.fetchData(this.valueFilter);
    }

    isActive(row: any): boolean {
        return row?.isActive !== false;
    }

    toggleActive(row: any): void {
        const nextActive = !this.isActive(row);
        this.attributeDefinitionService.editAttributeDefinition(row.id, { isActive: nextActive }).subscribe(() => {
            this.fetchData(this.valueFilter);
        });
    }

    handleClickAddEdit(id: number): void {
        this.router.navigate(id == 0 ? ["basic-info", "attribute-definition", "create"] : [`basic-info/attribute-definition/edit/${id}`]);
    }
}

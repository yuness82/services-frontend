import { BaseItemId } from '@/@enums/BaseItem.enum';
import { RecruitmentStatusEnum } from '@/@enums/RecruitmentStatus.enum';
import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { VariableCategoryService } from '../../variable-category.service';
import { IFormStructure } from '@/components/dynamic-filter/form.type';
import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { VariableCategoryFilter } from '../../interfaces&models/variable-category.data-model';
import { Router } from '@angular/router';
import { PersianDatePickerComponent } from '@/components/persian-date-picker/persian-date-picker.component';
import { MaxLengthValidator } from '@angular/forms';
import { ToPersianDateModule } from '@/components/to-persian-date/to-persian-date.module';
import { variablesComponent } from '@/pages/formula-management/variables/variables.component';
import { VariablesService } from '@/pages/formula-management/variables/variables.service';
import { VariableTypeEnum } from '../../enums/variable-type.enum';
@Component({
  selector: 'aja-list',
  templateUrl: './list.component.html',
})
export class VariableCategoryListComponent implements OnInit {
  valueFilter: VariableCategoryFilter;
  tableData: any = { data: [], total: 0 };
  loading: boolean = false;
  organizationOwner = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.OrganType);
  isActive: any = [{ value: true, label: 'فعال' }, { value: false, label: 'غیر فعال' }, { value: null, label: 'همه' }];
  tablePagination: PaginationServiceHelper = new PaginationServiceHelper(() => this.fetchData(this.valueFilter));
  selectedVariableCategory: any;

  constructor(
    private variableCategoryService: VariableCategoryService,
    private variables: VariablesService,
    private baseInfoItemService: BaseInfoItemService,
    private router: Router,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,

  ) { }

  ngOnInit(): void {
    this.fetchData();
    this.loadSelectOptionsFilter_1(BaseItemId.category, 'category');
    this.loadSelectOptionsFilter_2(VariableTypeEnum.Formula, 'variable');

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
      name: 'category',
      label: 'دسته بندی',
      column: '2',
    },

    {
      type: 'dropdown',
      name: 'variable',
      label: 'فرمول',
      column: '2',
    },

  ];


  loadSelectOptionsFilter_1 = (baseItemId: string, itemNameFilter: string) => {
    this.baseInfoItemService.getAllBaseItemByBaseInfoId(+baseItemId).subscribe((res: any) => {
      this.formOptions.filter((e) => e.name == itemNameFilter)[0].selectOptions = res.map((item) => ({
        label: item.name,
        value: item.id,
      }));
    });
  };
  loadSelectOptionsFilter_2 = (variableTypeEnum: number, itemNameFilter: string) => {
    this.variables.getAllByTypeId(+variableTypeEnum).subscribe((res: any) => {
      this.formOptions.filter((e) => e.name == itemNameFilter)[0].selectOptions = res.map((item) => ({
        label: item.title,
        value: item.id,
      }));
    });
  }

  fetchData = (data?) => {
    this.variableCategoryService
      .getAllVariableCategory({ ...data, page: this.tablePagination.page, limit: this.tablePagination.limit })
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
        this.variableCategoryService.deleteVariableCategory(data.id).subscribe((res) => {
          this.messageService.add({
            severity: "success",
            detail: " اطلاعات با موفقیت حذف گردید",
          });
        }),this.fetchData();
          err =>
            this.messageService.add({
              severity: "error",
              detail: "خطا در ثبت اطلاعات",
            })
      }
    })
    
  }


  handleEdit() {
    this.handleClickAddEdit(this.selectedVariableCategory.id)

  }

  handleClickAddEdit(id: number): void {
    this.router.navigate(id == 0 ? ["formula-management", "variable-category", "create"] : [`formula-management/variable-category/edit/${id}`]);
  }


  onRowSelect() {
    this.actionButtons = {
      add: true,
      edit: true,
      remove: true,
    };
  }
}

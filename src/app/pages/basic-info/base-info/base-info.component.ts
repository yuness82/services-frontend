import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { PaginationServiceHelper } from '../../../@helpers/pagination-service.helper';
import { BaseInfoDataValueModel, BaseInfoFilterList, BaseInfoGetResponseModel } from '../basic-info.data-model';
import { BaseInfoService } from '../basic-info.service';
import { IFormStructure } from '@/components/dynamic-filter/form.type';

@Component({
  selector: 'aja-value-info',
  templateUrl: './base-info.component.html',
  styleUrls: ['./base-info.component.scss'],
})
export class BaseInfoComponent implements OnInit {
  values: { total: number, data: BaseInfoDataValueModel[] }
  isLoading: boolean = true
  currentPage: number
  selectedBaseInfo: BaseInfoDataValueModel;
  currentLimit: number
  filter: BaseInfoFilterList

  formOptions: IFormStructure[] = [
    { type: 'text', name: 'name', label: 'جستجو بر اساس اطلاعات پایه', column: '4' }
  ];
  baseInfoListData: BaseInfoGetResponseModel = {
    data: [],
    total: 0
  }
  tablePagination: PaginationServiceHelper = new PaginationServiceHelper(() => this.fetchData())

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private messageService: MessageService,
    private baseInfoDataService: BaseInfoService,
    private confirmationService: ConfirmationService,
    private baseInfoService: BaseInfoService,

  ) {
  }

  ngOnInit(): void {
    this.fetchData()
  }
  onSortChange(){
    this.fetchData();
  }
  onFilterData(data) {
    this.filter = data;
    this.fetchData()
  }

  fetchData = () => {
    this.isLoading = true;

    this.baseInfoDataService.getAllBaseInfoWithPagination({
      filter: this.filter,
      page: this.tablePagination.page,
      limit: this.tablePagination.limit,
      ...this.tablePagination.sort
    }).subscribe((res: any) => {
      this.baseInfoListData = res
      this.values = res;
      this.isLoading = false;
    }, () => {
      this.isLoading = false;
      this.messageService.add({
        severity: 'error',
        summary: 'خطا',
        detail: 'دریافت اطلاعات با مشکل مواجه گردید',
        life: 1000
      })
    })

  }

  set SetFilterData(data) {
    this.filter = data;
    this.fetchData()
  }

  handleEdit() {
    this.handleClickAddEdit(this.selectedBaseInfo.id, this.selectedBaseInfo.systemId)
  }

  handleClickAddEdit(id: string | number, systemId: string | number | null): void {
    this.router.navigate([id, systemId], { relativeTo: this.route });
  }


  handleRemove() {
    this.onRemove(this.selectedBaseInfo)
  }

  routeToAllInfo() {    
    this.router.navigate([`basic-info/base-item`] , { queryParams: {baseInfoId : this.selectedBaseInfo.id}})
  }
  onFormReset(formData) {
    this.filter = formData
    this.fetchData()
  }

  onRemove(value): void {
    this.confirmationService.confirm({
      message: "ایا از حذف این رکورد مطمئن هستید ؟",
      key: "deleteDialog",

      accept: () => {
        this.removeBaseItemData(value.id)
        this.fetchData()
      },
    });
  }
  removeBaseItemData(id) {
    this.baseInfoService.deleteBaseInfo(id).subscribe((res: BaseInfoGetResponseModel): void => {
      this.messageService.add({
        severity: 'success',
        summary: 'موفق',
        detail: 'اطلاعات جدول حذف گردید'
      })
    }, err => {
      this.messageService.add({
        severity: 'error',
        summary: 'خطا',
        detail: 'عملیات با خطا مواجه گردید'
      })
    });
  }
}

import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { ConfirmationService, MessageService } from "primeng/api";
import { PaginationServiceHelper } from "../../../@helpers/pagination-service.helper";

import {
  BaseInfoDataValueModel,
  BaseItemDetailDataModel,
  BaseItemListDataModel,
} from "../basic-info.data-model";
import { BaseInfoService } from "../basic-info.service";
import { BehaviorSubject } from "rxjs";
import { IFormStructure } from "@/components/dynamic-filter/form.type";
import { BaseInfoItemService } from "@/@services/base-info-item/base-info-item.service";

@Component({
  selector: "aja-base-item",
  templateUrl: "./base-item.component.html",
  styleUrls: ["./base-item.component.scss"],
})
export class BaseItemComponent implements OnInit {
  filterValues: BehaviorSubject<any> = new BehaviorSubject(null);
  baseInfoId: number = 0;
  isLoading: boolean = true;
  currentPage: number;
  currentLimit: number;
  filter: any = {};
  selectedBaseInfoItem: BaseItemDetailDataModel;
  selectedBaseInfo: BaseInfoDataValueModel;
  values: Array<BaseItemListDataModel>;
  results: Array<BaseInfoDataValueModel> = [];
  filteredResult: Array<BaseInfoDataValueModel> = [];
  tablePagination: PaginationServiceHelper = new PaginationServiceHelper(() =>
    this.fetchData(+this.baseInfoId)
  );

  formOptions: IFormStructure[] = [
    { type: "text", name: "name", label: "جستجو", column: "4" },
  ];
  actionButtons: { add: boolean; edit: boolean; remove: boolean } = {
    add: false,
    edit: false,
    remove: false,
  };

  constructor(
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private router: Router,
    private route: ActivatedRoute,
    private baseInfoItemService: BaseInfoItemService,
    private baseInfoService: BaseInfoService
  ) { }
  onFilterData(data) {
    this.filter = data;
    this.fetchData(+this.baseInfoId, data);
  }

  ngOnInit(): void {

    this.route.queryParams.subscribe((param) => {
      if (param.baseInfoId) {
        (this.baseInfoId = param.baseInfoId), this.fetchData(param.baseInfoId);
      }
    });
  }
  onFormReset(formData) {
    this.fetchData(+this.baseInfoId, formData);
  }
  fetchData(baseInfoId: number | string, filter = {}) {
    this.isLoading = true;
    this.baseInfoItemService
      .getAllBaseItem({
        baseInfoId,
        page: this.tablePagination.page,
        limit: this.tablePagination.limit,
        filter,
      })
      .subscribe(
        (res: any) => {
          this.values = res;
          this.isLoading = false;
        },
        () => {
          this.isLoading = false;
          this.messageService.add({
            severity: "error",
            summary: "خطا",
            detail: "دریافت اطلاعات با مشکل مواجه گردید",
            life: 1000,
          });
        }
      );
  }

  set SetFilterData(event) {
    this.filter = event;
    this.fetchData(+this.baseInfoId);
  }


  search(event) {
    this.baseInfoService
      .getAll({
        name: event.query,
        page: 1,
        limit: 10,
      })
      .subscribe((res: any) => {
        this.results = res.data;
        this.filteredResult = res.data;
      });

  }

  onSelection(value) {
    if (value.id === this.baseInfoId) {
      let data = {
        ...value,
        name: "",
      };

      this.values = [];
      this.selectedBaseInfo = data.name;
      this.selectedBaseInfo = data.name;
      return;
    }

    this.baseInfoId = value.id;
    this.selectedBaseInfo = value.name;
    this.actionButtons = {
      add: true,
      edit: true,
      remove: true,
    };
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        baseInfoId: this.baseInfoId,
      },
    });
  }
  // loadBaseInfo(event) {
  //   const page = event.first / event.rows + 1;
  //   this.currentPage = page;
  //   this.currentLimit = event.rows;
  //   this.fetchData(+this.baseInfoId);
  // }

  handleClickAddEdit(operation: "create" | "edit", baseItemId) {
    console.log("baseItemId : ", baseItemId, "baseInfoId : ", this.baseInfoId);

    this.router.navigate(
      [
        "/basic-info/base-item/" +
        this.baseInfoId +
        "/" +
        operation +
        "/" +
        baseItemId,
      ],
      {
        queryParams: {
          baseInfoId: this.baseInfoId,
        },
      }
    );
  }

  onRemove(value): void {
    this.confirmationService.confirm({
      message: "ایا از حذف این رکورد مطمئن هستید ؟",
      key: "deleteDialog",

      accept: () => {
        this.removeBaseItemData(value.id)

      },
    });
  }

  removeBaseItemData(id) {
    this.baseInfoItemService.removeBaseItem(id).subscribe(
      (res: BaseItemListDataModel) => {
          this.messageService.add({
            severity: "success",
            summary: "موفق",
            detail: "رکورد حذف گردید",
          });
      }, 
      err => {
        this.messageService.add({
          severity: "error",
          summary: "خطا",
          detail: "عملیات با خطا مواجه گردید",
        });
      }
    );
    this.fetchData(this.baseInfoId)
  }

  onRowSelect() {
    this.actionButtons = {
      add: true,
      edit: true,
      remove: true,
      // TODO
      // edit: !this.actionButtons.edit,
      // remove: !this.actionButtons.remove,
    };
  }
}

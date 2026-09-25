
import { PaginationServiceHelper } from "@/@helpers/pagination-service.helper";
import { IFormStructure } from "@/components/dynamic-filter/form.type";
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  OnInit
} from "@angular/core";
import { FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { ConfirmationService } from "primeng/api";
import { BehaviorSubject } from "rxjs/internal/BehaviorSubject";
import { LoanInfoService } from "../../loan-info.service";
import { BaseInfoItemService } from "@/@services/base-info-item/base-info-item.service";
import { BaseItemId } from "@/@enums/BaseItem.enum";
import { LoanInfoFilter } from "../../interfaces&models/loan-info.data-model";
@Component({
  selector: "aja-list",
  templateUrl: "./list.component.html",
})
export class LoanInfoListComponent implements OnInit {
  tablePagination: PaginationServiceHelper = new PaginationServiceHelper();
  tableData: any = { data: [], total: 0 }; 
  personalId: string;
  filterValues: BehaviorSubject<any> = new BehaviorSubject(null);
  isActive: any = [{ value: true, label: 'فعال' }, { value: false, label: 'غیر فعال' }, { value: null, label: 'همه' }];
  selectedLoanInfo: any;
  valueFilter: LoanInfoFilter;
  formOptions: IFormStructure[] = [
    {
      type: "dropdown",
      name: "loanTypeId",
      label: "نوع وام",
      column: "2",
    },

    {
      type: 'dropdown',
      name: 'loanGroupId',
      label: 'نوع گروه وام',
      column: '2',
    },

    {
      type: 'dropdown',
      name: 'loanCashTypeId',
      label: 'نوع صندوق وام',
      column: '2',
    },

    {
      type: 'dropdown',
      name: 'salaryIncreaseDecreaseId',
      label: 'کد کسری/اضافی(حقوقی)',
      column: '2',
    },
  ];

  nationalCode: string;
  constructor(
    private router: Router,
    private confirmationService: ConfirmationService,
    private activatedRoute: ActivatedRoute,
    private CDR: ChangeDetectorRef,
    private loanInfoService: LoanInfoService,///////
    private baseInfoItemService: BaseInfoItemService,

  ) {

  }
  ngOnInit(): void {

    this.fetchData();
    this.loadSelectOptionsFilter(BaseItemId.loanType, 'loanTypeId');
    this.loadSelectOptionsFilter(BaseItemId.loanGroup, 'loanGroupId');
    this.loadSelectOptionsFilter(BaseItemId.loanCashType, 'loanCashTypeId');
    this.loadSelectOptionsFilter(BaseItemId.salaryIncreaseDecrease, 'salaryIncreaseDecreaseId');
  }
  actionButtons: { add: boolean; edit: boolean; remove: boolean } = {
    add: false,
    edit: false,
    remove: false,

  };

  fetchData = (data?) => {
    this.loanInfoService
      .getAllLoanInfo({ ...data, page: this.tablePagination.page, limit: this.tablePagination.limit, ...this.tablePagination.sort })
      .subscribe((res) => {
        this.tableData = res;
      });
  };

  onSortChange() {
    this.fetchData();
  }
  onFormSubmit(event) {
    this.personalId = event.personalId
    console.log(this.personalId);

    this.getAllLoanInfo()
  }

  getAllLoanInfo() {

    this.loanInfoService
      .getAllLoanInfo({
        page: this.tablePagination.page,
        limit: this.tablePagination.limit,
      })
      .subscribe((res) => {
        this.tableData = res;
      });
  }

  deleteEntity(data) {
    this.confirmationService.confirm({
      message: 'آیا از حذف این مورد مطمئن هستید؟',
      key: 'deleteDialog',
      accept: () => {
        this.loanInfoService.deleteLoanInfo(data.id).subscribe((res) => {
          this.fetchData();
        });
      },
    });
  }
  onFormReset(formData) {
    this.tableData = { data: [], total: 0 }

    this.router.navigate([])
  }

  onFilterData(data) {
    this.valueFilter = data;
    this.fetchData(this.valueFilter);
  }

  handleRemove(id) {
    this.confirmationService.confirm({
      message: "آیا از حذف این دوره  مطمئن هستید ؟",
      key: "deleteDialog",

      accept: () => {
        this.deleteLoanInfo(id);
      },
    });
  }

  loadSelectOptionsFilter = (baseItemId: string, itemNameFilter: string) => {
    this.baseInfoItemService.getAllBaseItemByBaseInfoId(+baseItemId).subscribe((res: any) => {
      this.formOptions.filter((e) => e.name == itemNameFilter)[0].selectOptions = res.map((item) => ({
        label: item.name,
        value: item.id,
      }));
    });
  };





  deleteLoanInfo(id) {
    this.loanInfoService
      .deleteLoanInfo(id.toString())
      .subscribe(() => {
        this.getAllLoanInfo();
      });
  }
  //////////////////////////////////////
  handleEdit() {
    this.handleClickAddEdit(this.selectedLoanInfo.id)
  }

  handleClickAddEdit(id: number): void {
    this.router.navigate(id == 0 ? ["loan", "loan-info", "create"] : [`loan/loan-info/edit/${id}`]);
  }


  onRowSelect() {
    this.actionButtons = {
      add: true,
      edit: true,
      remove: true,
    };
  }

}

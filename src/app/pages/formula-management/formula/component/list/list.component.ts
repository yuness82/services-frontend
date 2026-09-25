import { PaginationServiceHelper } from "@/@helpers/pagination-service.helper";
import { IFormStructure } from "@/components/dynamic-filter/form.type";
import { AfterViewInit, ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { ConfirmationService, MessageService } from "primeng/api";
import { BehaviorSubject } from "rxjs/internal/BehaviorSubject";
import { FormulaService } from "../../formula.service";
import { VariableType } from "../../constant/variable-type.constant";
import { queryParamsBuilder } from "@/@helpers/QueryParamBuilder.helper";
import { RecruitmentStatusEnum } from "@/@enums/RecruitmentStatus.enum";
import { VariableCategoryService } from "@/@services/variable-category/variable-category.service";



@Component({
  selector: "aja-list",
  templateUrl: "./list.component.html",
})
export class FormulaListComponent implements OnInit {
  tableData: any = { data: [], total: 0 };
  filterForm: FormGroup;
  tablePagination: PaginationServiceHelper = new PaginationServiceHelper(() => this.fetchData(this.valueFilter));
  filterValues: BehaviorSubject<any> = new BehaviorSubject(null);
  formulaName: string;
  formulType: number;
  userFormulas: any;
  valueFilter: any;
  selectedvariable: any;

  formOptions: IFormStructure[] = [
    {
      type: "dropdown",
      name: "formulType",
      label: "نوع متغیر",
      column: "2",
    },
    {
      type: "dropdown",
      name: "variableId",
      label: "عنوان فرمول",
      column: "2",
    }

  ];

  constructor(
    private router: Router,
    private confirmationService: ConfirmationService,
    private activatedRoute: ActivatedRoute,
    private CDR: ChangeDetectorRef,
    private formulaService: FormulaService,
    private variableCategory: VariableCategoryService,
    private messageService: MessageService,

  ) {

  }
  ngOnInit(): void {
    this.fetchData();
  }

  perator

  actionButtons: {edit: boolean; remove: boolean } = {
    edit: false,
    remove: false,
  };
  
  onRowSelect() {
    this.actionButtons = {
      edit: true,
      remove: true,
    };    
    console.log("---" , this.selectedvariable);
    
  }
  onRowUnSelect() {
    this.actionButtons = {
      edit: false,
      remove: false,
    };  
      
  }

  fetchData = (data?) => {
    this.variableCategory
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
        this.variableCategory.deleteVariableCategory(data.id).subscribe((res) => {
          this.messageService.add({
            severity: "success",
            detail: " اطلاعات با موفقیت حذف گردید",
          });
          this.fetchData();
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
    this.handleClickAddEdit(this.selectedvariable.variableId , this.selectedvariable.categoryId)


  }

  handleClickAddEdit(id: number , category: number): void {
    this.router.navigate(id == 0 ? ["formula-management", "formula", "create"] : [`formula-management/formula/edit/${id}/${category}`]);
  }

}
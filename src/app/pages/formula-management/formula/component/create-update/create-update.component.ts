import { AfterViewInit, Component, OnInit, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { Observable, find, from, map, pipe, finalize } from "rxjs";
import { BaseInfoItemService } from "@/@services/base-info-item/base-info-item.service";
import { PersonelFinderComponent } from "@/components/personel-finder/personel-finder.component";
import { BaseItemId } from "@/@enums/BaseItem.enum";
import { FormulaService } from "../../formula.service";
import { VariableTypeEnum } from "../../enums/variable-type.enum";
import { __values } from "tslib";
import { VariableDetailsService } from "@/@services/variable-details/variable-details.service";
import { MessageService } from "primeng/api"; 
import { VariableCategoryService } from "@/@services/variable-category/variable-category.service";
import { VariablesService } from "@/pages/formula-management/variables/variables.service";

@Component({
  selector: "aja-create-update",
  templateUrl: "./create-update.component.html",
})
export class CreateUpdateComponent implements OnInit {
  @ViewChild("pFinder") pFinder: PersonelFinderComponent;

  form: FormGroup;
  fm: FormGroup;
  filterParams: any;
  personalId: any;
  operatorsConstant: any;
  formulaName: any;
  categoryName: any;
  userFormulas: any;
  selectedFormulaId: any;
  mainVariableId$: any;
  joinedFormula: any;
  persianJoinedFormula: any;
  selectedOperators: any[] = [];
  formulaArray: any[] = [];
  formulaId?: number = NaN;
  categoryId?: number
  isLoading = false;
  revision: string | null = null;
  loadVersion = 0;
  sorted: any[] = [];
  formOptions: any;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private baseInfoItemService: BaseInfoItemService,
    private variablesService: VariablesService,
    private variableDetailsService: VariableDetailsService,
    private formulaService: FormulaService,
    private messageService: MessageService,
  ) { }

  get itmes(): FormArray {
    return this.form.get('items') as FormArray
  }

  actionButtons: { add: boolean } = {
    add: false,
  };

  onSelect() {
    this.actionButtons = {
      add: true,
    };
  }

  unSelect() {
    this.actionButtons = {
      add: false,
    };
  }
  ngOnInit() {
    this.fetchDropDownField();
    this.fm = this.fb.group({
      variableId: [{ value: null, disabled: true }, Validators.required],
    });
    this.form = this.fb.group({
      items: this.fb.array([]),
    });

    this.formulaId =
      Number(this.route.snapshot.paramMap.get('id'));
    this.categoryId =
      Number(this.route.snapshot.paramMap.get('category'));
    if (this.formulaId) {
      this.variablesService.getVariablesById(this.formulaId).subscribe((res) => {
        this.formulaName = [res]

      })
      this.baseInfoItemService.getBaseItemById(this.categoryId).subscribe((res) => {
        this.categoryName = [res]
      })
      this.mainVariableId$ = this.formulaId
      this.onSelect();
      this.loadFormula(this.formulaId, this.categoryId)
    }
    else {
      this.variablesService.getAllByTypeId(+VariableTypeEnum.Formula).subscribe((res) => this.formulaName = res)
      this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.category).subscribe((res) => this.categoryName = res)
      this.fm.get('variableId')?.enable();
      this.fm.get('categoryId')?.enable();
    }
  }


  fetchDropDownField() {
    this.variablesService.getAllVariables().subscribe((res) => {
      this.operatorsConstant = res.data;
      this.itmes?.controls.forEach((row, index) => this.updateOperator(null, index, row.value.variableId));
    })

  }

  loadFormula(id: number, category: number | null) {
    this.formReset();
    this.revision = null;
    const version = ++this.loadVersion;
    this.isLoading = true;
    this.variableDetailsService.getDefinition(id).pipe(finalize(() => {
      if (version === this.loadVersion) this.isLoading = false;
    })).subscribe({
      next: res => {
        if (version !== this.loadVersion) return;
        this.revision = res.revision;
        this.sorted = res.data;
        this.fm.patchValue({ variableId: id });
        this.editOperator(this.sorted);
      },
      error: () => this.messageService.add({ severity: 'error', detail: 'دریافت فرمول انجام نشد؛ دوباره انتخاب کنید.' }),
    });
    if (category) {
      this.baseInfoItemService.getBaseItemById(category).pipe(map((res: any) => res.id)).subscribe((res) => {
        this.fm.patchValue({
          categoryId: res
        })
      })
    }
  }

  editOperator(sorted: any) {
    for (const sort of sorted) {
      this.addOperator(sort.variableId);
    }
  }

  addOperator(variableId: number | null = null) {
    const indexVal = this.itmes.length;
    this.itmes.push(
      this.fb.group({
        variableId: [variableId, Validators.required],
        indexVal: [indexVal],
      })
    );

    if (variableId)
      this.updateOperator(null, indexVal, variableId);
  }

  removeOperator(index: number) {
    this.itmes.removeAt(index);
    this.selectedOperators.splice(index, 1);
    this.updateJoinOperator();
  }

  updateMainVariable($event) {
    this.mainVariableId$ = $event.value;
    if (!this.mainVariableId$) {
      this.unSelect();
      this.formReset();
    }
    else {
      this.loadFormula(this.mainVariableId$, null);
      this.onSelect();
    }

  }

  formReset() {
    for (var index = this.itmes.length; index >= 0; index--) {
      this.removeOperator(index);
    }
  }

  updateOperator(event: any, index: number, id: number | null = null) {
    let selected;
    if (id)
      selected = id;
    else
      selected = event.value;
    const temp = (this.operatorsConstant || []).find(op => op.id == selected);

    this.selectedOperators[index] = {
      ...temp,
      indexVal: index + 1
    };
    this.updateJoinOperator();
  }

  updateJoinOperator() {
    this.joinedFormula =
      this.selectedOperators
        .map(op => op.token)
        .join(' ');
    this.persianJoinedFormula =
      this.selectedOperators
        .map(op => op.title)
        .join(' ');

  }

  removeJoinOperator(index: number) {
    this.selectedOperators.splice(index, 1);
    this.updateJoinOperator();
  }

  get formControl() {
    return this.form.controls;
  }
  returnToListPage() {
    this.router.navigateByUrl('formula-management/formula');
  }

  onUserSelect(event) {
    this.form.controls.personnelId.patchValue(event.PersonnelId);
  }

  updateFormula() {
    this.formulaService
      .updateFormula({
        id: this.selectedFormulaId.toString(),
        body: this.form.value,
      })
      .subscribe((res) =>
        this.router.navigate(
          ["formula-management", "formula", "list"],
          {
            queryParams: this.filterParams,
          }
        )
      );
  }

  save() {
    if (this.isLoading || !this.revision || this.form.invalid || this.fm.invalid || !this.itmes.length) return;
    const mainVariableId = this.fm.getRawValue().variableId;
    this.isLoading = true;
    this.variableDetailsService.replaceDefinition(mainVariableId, {
      variableIds: this.itmes.getRawValue().map(item => item.variableId), expectedRevision: this.revision,
    }).pipe(finalize(() => this.isLoading = false)).subscribe({
      next: res => {
        this.revision = res.revision;
        this.messageService.add({ severity: 'success', detail: 'فرمول به‌صورت کامل ذخیره شد.' });
        this.returnToListPage();
      },
      error: error => this.messageService.add({ severity: 'error', detail: error.status === 409
        ? 'فرمول هم‌زمان تغییر کرده است؛ ابتدا آن را بازخوانی کنید.'
        : 'ذخیره انجام نشد. ترتیب عملگرها و ارجاع‌های فرمول را بررسی کنید؛ نسخه قبلی حفظ شد.' }),
    });
  }
  trackByIndex(index: number) { return index; }
}

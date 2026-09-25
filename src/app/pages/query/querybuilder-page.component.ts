import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { QueryType } from "./queryType.enum";
import * as moment from "jalali-moment";
import { ValueType } from "./TypeFields.enum";
import { Observable, map } from "rxjs";
import { BaseInfoItemService } from "@/@services/base-info-item/base-info-item.service";
import { QueryBuilderService } from "@/@services/queryBuilder/query-builder.service";

type filterType = {
  id: number;
  name: string;
  disable: boolean;
  field: string;
  sort: string;
};
@Component({
  selector: "app-query",
  templateUrl: "./querybuilder-page.component.html",
  styleUrls: ["./querybuilder-page.component.scss"],
})
export class QueryBuilder {
  conditions: any[];
  tbl: any = "";
  allSubjects$: Observable<[]> = this.queryBuilderService.getAllBySystemId(
    QueryType.systemId,
    () => (this.isLoading = false)
  );
  propertyList$: Observable<[]>;
  fields$: Observable<[]>;
  operator: any;
  DegreeOptions$: Observable<any[]>;

  DegreeValue: [];
  queryForm: FormGroup;
  formForTwoSelectoreTop: FormGroup;
  logicalOperator: string = "AND";

  valueType = ValueType;
  checkfield: any[];
  orderBy: string = "ASC";
  sortByfield: string[];
  selectColumns: any[];
  isLoading: boolean = false;
  column: any[];
  filterColumn: any[];
  resultQuery: any[] = [];
  tableHeader: any[] = [];
  filters: filterType[];
  fieldSort: string = "";
  viewName: string = "";
  numberOfRow: any = "";
  idProperty: string = "";
  property: string = "";
  stringFilter: any[] = [];
  formGroups: any;
  persianCondition: any = "";
  whereClass: string = "";
  textareaCondition: any[] = [];
  nameList: any;
  constructor(
    private formBuilder: FormBuilder,
    private queryBuilderService: QueryBuilderService,
    private baseInfoItemService: BaseInfoItemService
  ) {
    this.filters = [];
    this.conditions = [];
  }

  getTableName(e) {
    this.tbl = e.value;
    this.propertyList$ = this.queryBuilderService.getSubjectProperty(this.tbl);
    this.fields$ = this.queryBuilderService.getAllBySubjectId(this.tbl.id);
  }

  getColumnsName(event) {
    this.selectColumns = [];
    for (const key of event.value) {
      this.selectColumns.push(key.name);
      this.column = this.selectColumns.map(
        (selectColumn) => `[${selectColumn}]`
      );
    }
  }
  getSortFilterName(event) {
    this.sortByfield.push(this.fieldSort + this.orderBy);
  }
  awe(value) {
    if (value.inputValue) return value.inputValue;
    if (value.degree) return value.degree;
    if (value.organId) return value.organId;
    return "";
  }
  checkPropertyType(event) {
    let check = event.value;
    this.checkfield = check;
    this.idProperty = check.propertyTypeId.toString();
    this.queryBuilderService
      .getOperatorType(this.idProperty)
      .subscribe((res) => {
        this.operator = res;
      });
    if (check.propertyValue !== null) {
      this.DegreeOptions$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(
        check.propertyValue
      );
      this.baseInfoItemService
        .getAllBaseItemByBaseInfoId(check.propertyValue)
        .subscribe((res) => (this.nameList = res));
    }
  }

  deleteRow(index: number): void {
    this.conditions.splice(index, 1);
  }
  getTitledegree(value) {
    let name: string = "";

    if (!Array.isArray(value)) return value;
    this.nameList
      .filter((item) => value.includes(item.id))
      .map((i) => (name += `، ${i.name} `));
    return name;
  }
  convertFormToJson(): void {
    if (!this.queryForm.valid) {
      this.queryForm.markAllAsTouched();
      return;
    }
    const mainFormValue = this.queryForm.value;
    let obj: any = {};
    for (const key in mainFormValue) {
      if (Object.prototype.hasOwnProperty.call(mainFormValue, key)) {
        const element = mainFormValue[key];
        if (typeof element == "string") {
          if (element !== "") {
            obj[key] = element;
          }
        }
        if (typeof element == "number") {
          obj[key] = element;
        }
        if (Array.isArray(element)) {
          if (element.length >= 1) {
            obj[key] = element;
          }
        }
        if (key === "selectField") {
          console.log(element.propertyName);

          obj[key] = element.propertyName;
        }
      }

      this.queryForm.reset();
      this.idProperty = "";
    }

    obj.operator = this.operator.find(
      (item) => item.englishTitle === obj.operator
    );

    this.conditions = [
      ...this.conditions,
      {
        filter: obj.selectField,
        operator: obj.operator,
        value: this.awe(obj),
        inactive: false,
      },
    ];

    this.textareaCondition.push(
      "[" +
        obj.selectField +
        "]" +
        obj.operator.englishTitle.replace("@InputValue", this.awe(obj))
    );
  }

  addSortFilter() {
    let compairFieldSort = `[${this.fieldSort} ] ${this.orderBy}`;

    const exits = this.filters.some((obj) => obj.name === compairFieldSort);
    if (!exits) {
      this.filters.push({
        id:
          this.filters.length == 0
            ? 1
            : this.filters[this.filters.length - 1].id + 1,
        field: this.fieldSort.toString(),
        name: compairFieldSort,
        disable: false,
        sort: this.orderBy,
      });
    }
    this.filters = [...this.filters];
  }
  deleteAllCondition() {
    this.whereClass = "";
    this.property = "";
    this.persianCondition = "";
  }
  addTofilterFunction(value: any) {
    value.disable = true;
    this.stringFilter.push(value.name);
    this.stringFilter = [...this.stringFilter];
  }
  deleteSorts() {
    this.filters = [];
  }
  onOperatorChange(operator: string): void {
    this.logicalOperator = operator;
  }
  async ngOnInit() {
    this.formForTwoSelectoreTop = this.formBuilder.group({
      selectedColumn2: ["", Validators.required],
      selectTable: ["", Validators.required],
    });

    this.queryForm = this.formBuilder.group({
      selectField: [null, Validators.required],
      operator: ["", Validators.required],
      executeDate: [""],
      inputValue: [""],
      degree: [[]],
      organId: [""],
    });
  }

  setCondition(
    value: any,
    text: string,
    index: number,
    persianTitle: any,
    filter
  ) {
    this.textareaCondition.push(text);
    this.property += text;
    let textPer = `[${filter}] ${persianTitle} ${this.getTitledegree(value)}`;
    this.persianCondition += textPer;
  }

  ruleCondition(text: string): void {
    if (!text) return;
    this.property += " " + text + " ";
    this.persianCondition += " " + text + " ";
  }
  deleteFilterRow(value) {
    this.filters = this.filters.filter((item) => item.id !== value.id);
    this.whereClass = "";
    this.persianCondition = "";
    this.property = "";
  }
  sendCondition(): void {
    const detectText: any = ["AND", "OR"];
    const wordsFound =
      this.property.includes("AND") || this.property.includes("OR");
    const validValue =
      this.persianCondition.includes("AND") || this.property.includes("OR");
    if (!wordsFound || !validValue) {
      const stringArray = this.textareaCondition.join("@").replace("@", "AND ");
      this.whereClass = stringArray;
    } else {
      this.whereClass = this.property;
    }
    // console.log(
    //   "SELECT" +
    //     " " +
    //     this.column +
    //     " " +
    //     "From" +
    //     " " +
    //     "[" +
    //     this.tbl.databaseName +
    //     "]" +
    //     "." +
    //     "[" +
    //     this.tbl.schemaName +
    //     "]" +
    //     "." +
    //     "[" +
    //     this.tbl.viewName +
    //     "]" +
    //     " " +
    //     "WHERE" +
    //     " " +
    //     this.whereClass +
    //     " " +
    //     "order by" +
    //     " " +
    //     " " +
    //     this.stringFilter +
    //     " "
    // );
    this.queryBuilderService
      .getQueryResult({
        field: this.column.toString(),
        viewName:
          this.formForTwoSelectoreTop.get("selectTable").value.databaseName +
          "." +
          this.formForTwoSelectoreTop.get("selectTable").value.schemaName +
          "." +
          this.formForTwoSelectoreTop.get("selectTable").value.viewName,
        whereClause: this.whereClass,
        sort:
          this.stringFilter.toString() === ""
            ? "[تاریخ اعزام ] Asc"
            : this.stringFilter.toString(),
      })

      .subscribe((res) => {
        this.resultQuery = res.data;
        this.whereClass = "";
        if (this.resultQuery.length > 0) {
          this.tableHeader = Object.keys(this.resultQuery[0]);
        }
        this.numberOfRow = res.total;
      });
  }
}

import { debounceTime } from 'rxjs/operators';
import { FormGroup, FormBuilder, FormControl } from '@angular/forms';
import { Component, Input, OnInit, AfterViewInit, AfterContentInit } from '@angular/core';

@Component({
  selector: 'aja-preview-data-table-workflow',
  templateUrl: './preview-data-table-workflow.component.html',
  styleUrls: ['./preview-data-table-workflow.component.scss']
})
export class PreviewDataTableWorkflowComponent implements OnInit {

  @Input() tableData: any;
  @Input() tableConfig: any[];
  @Input() tableFilter: any[];
  @Input() hasFilter: boolean;
  filterForm: FormGroup = new FormGroup({});
  isFiltering: boolean = false;
  filterTableData = [];
  selectedRow: any;
  constructor() { }

  ngOnInit(): void {
    this.createForm();
  }

  createForm(): void {
    this.tableConfig?.map((item: { FieldName: string; }) => {
      this.filterForm.addControl(item.FieldName, new FormControl(''));
    })
    this.tableFilter?.map((item: { [x: string]: any; }) => {
      Object.keys(item).map(obj => {
        item[obj.split('_')[1]] = item[obj];
        delete item[obj];
      })
    });
    this.filterForm.valueChanges.pipe(debounceTime(500)).subscribe(res => {
      this.isFiltering = !Object.values(res).every((p: String) => p.trim() == '');
      this.filterTableData = [];
      let tableDataClone: any[] = this.tableFilter;
      Object.keys(res).forEach(k => {
        tableDataClone = tableDataClone.filter(p => p[k]?.toString().includes(res[k]));
      });
      tableDataClone.map(item => {
        const rowData = [];
        Object.keys(item).map(key => {
          rowData.push(item[key]);
        });
        this.filterTableData.push(rowData)
      });
    })
  }

  calculateColSpan(index: string | number): number {
    return this.tableConfig[index].ColSpan;
  }
}

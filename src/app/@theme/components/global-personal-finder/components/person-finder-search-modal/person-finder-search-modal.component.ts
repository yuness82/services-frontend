import { Component, HostListener, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { LazyLoadEvent } from 'primeng/api';

@Component({
  selector: 'aja-person-finder-search-modal',
  templateUrl: './person-finder-search-modal.component.html',
})
export class PersonFinderSearchModalComponent implements OnInit {
  form: FormGroup
  @Input() disabled: boolean = false;
  contextData = this.config.data

  treeLoading: boolean = false
  tableData = { data: [], total: 0 }
  selectedRows = []

  tablePagination: PaginationServiceHelper = new PaginationServiceHelper(() => this.loadData())

  @HostListener('window:keyup', ['$event'])
  keyEvent(event: KeyboardEvent) {
    if (event.key == 'Enter') {
      this.onPressEnter()
    }
  }

  constructor(
    private fb: FormBuilder,
    public dialogRef: DynamicDialogRef,
    public config: DynamicDialogConfig,
    private personalService: PersonalService
  ) {
    this.form = this.fb.group({
      personelNo: null,
      nationalCode: null,
      firstName: null,
      lastName: null,
    });
  }
  ngOnInit(): void {
    this.loadData()
    /* if (this.parentFormData.value.control) {
      this.organTreeData = this.createSystemsMenu(this.organParentsInfo, null)
      this.searchTitle = this.parentFormData.value.organTitle
      this.searchTitleDisabled = true
    } else
      this.fetchTree() */
  }
  get filterButtonIsDisabled() {
    return Object.values(this.form.value).join('').length == 0
  }

  onPressEnter() {
    this.loadData({})
  }


  onClickFilter() {
    this.onPressEnter()
  }

  onClickSelect() {
    this.contextData.onUserSelect.emit(!this.selectedRows?.length ? [this.selectedRows] : this.selectedRows)
    this.dialogRef.close();
  }

  onClickClose() {
    this.dialogRef.close();
  }

  loadData = (event: LazyLoadEvent = null) => {
    this.treeLoading = true
    this.personalService.getAllLearning({
      ...this.form.value,
      hasProperty: this.contextData.hasProperty,
      page: this.tablePagination.page,
      limit: this.tablePagination.limit

    }).subscribe({
      next: (res) => this.tableData = res,
      complete: () => this.treeLoading = false
    })
  };
}


import { Pipe, PipeTransform } from "@angular/core";
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { PaginationServiceHelper } from '../../../../../@helpers/pagination-service.helper';
import { PersonalService } from '../../../../../@services/personal/personal.service';
@Pipe({
  name: "joinListWithCommaPipe",
})
export class JoinListWithCommaPipe implements PipeTransform {
  transform(value: any[], ...args: any): unknown {
    if (!value?.length) return ' - '
    if (args[0] === 'geographicalPlace') {
      return value.sort((a, b) => a.orderNumber - b.orderNumber)
        .map((v: any, index) => v[args[0]][args[1]]).join(" / ")
    }
    return value.map((v: any, index) => v[args[0]][args[1]]).join(" / ")
  }
}

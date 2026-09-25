import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { ConfirmationService, LazyLoadEvent } from 'primeng/api';
import { DialogService, DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { JobFinderService } from '../../job-finder.service';

@Component({
  selector: 'aja-job-finder-search-modal',
  templateUrl: './job-finder-search-modal.component.html',
})
export class JobFinderSearchModalComponent implements OnInit {
  tablePagination: PaginationServiceHelper = new PaginationServiceHelper(() =>{
    this.fetchData()
  });
  form: FormGroup;

  tableData: any
  selectedRow: any = null
  disabled: boolean = false
  contextData = this.config.data

  @Input() parentFormData = null
  @Input() onJobSelect = null

  constructor(
    private fb: FormBuilder,
    public dialogService: DialogService,
    public dialogRef: DynamicDialogRef,
    private confirmationService: ConfirmationService,
    private jobFinderService: JobFinderService,
    public config: DynamicDialogConfig


  ) {
    this.form = this.fb.group({
      serialUnit: [null],
      sectionCode: [null],
      rowCode: [null],
    });
  }

  ngOnInit(): void {
    this.fetchData()
  }

  fetchData = (event: LazyLoadEvent = null) => {
      this.jobFinderService.getAllJobsInfo({
        ...queryParamsBuilder(this.form.value),
        page: this.tablePagination.page,
        limit: this.tablePagination.limit,
      }).subscribe(res=>{
        this.tableData = res;

      })
  };

  onClickFilter() {
    this.fetchData();
  }

  onClickSelect() {
    
    if (this.selectedRow.assignmentsLength >= this.selectedRow.capacity)
      return this.confirmationService.confirm({
        message: ' انتصاب مضاعف انجام می دهید.آیا عملیات را تایید می کنید؟ ',
        header: 'تائید عملیات',
        icon: 'pi pi-exclamation-circle',
        accept: () => {
          this.contextData.onJobSelect.emit(this.selectedRow)
          this.dialogRef.close();
        },
        key: "job-finder-confirmation"
      });
    this.contextData.onJobSelect.emit(this.selectedRow)
    this.dialogRef.close();
  }

  onClickClose() {
    this.dialogRef.close();
  }

  rowSelected(event): void {
    this.selectedRow = event.data;
  }

  onDoubleClick = (rowData) => {
    if (rowData.assignmentsLength >= rowData.capacity)
      return this.confirmationService.confirm({
        message: ' انتصاب مضاعف انجام می دهید.آیا عملیات را تایید می کنید؟ ',
        header: 'تائید عملیات',
        icon: 'pi pi-exclamation-circle',
        accept: () => {
          this.contextData.onJobSelect.emit(rowData)
          this.dialogRef.close();
        },
        key: "job-finder-confirmation"
      });
      this.contextData.onJobSelect.emit(rowData)
    this.dialogRef.close();
  };

}


import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { PersonalInfoInterface } from '@/@interfaces/PersonalInterface.interface';
import { ApplicantService } from '@/@services/applicant/applicant.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DialogService, DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'aja-applicant-finder-search-modal',
    templateUrl: './applicant-finder-search-modal.component.html',
})
export class ApplicantFinderSearchModalComponent implements OnInit {
    tablePagination: PaginationServiceHelper = new PaginationServiceHelper(() => this.loadData());
    tableData = { data: [], total: 0 };
    tableLoading: boolean = false;
    form: FormGroup;
    selectedPersonal: PersonalInfoInterface = null;
    selectedRow: any = null; //PersonalInfoInterface = null
    selectedRows = [];
    contextData = this.config.data;

    educationLevelIds: { label: string; value: number }[];

    constructor(
        private fb: FormBuilder,
        public dialogService: DialogService,
        private applicantService: ApplicantService,
        public ref: DynamicDialogRef,
        public config: DynamicDialogConfig
    ) {
        this.form = this.fb.group({
            nationalNo: [null],
            firstName: [null],
            lastName: [null],
        });
        this.tablePagination.setSort({ field: 'nationalNo', order: 'ASC' });
    }
    ngOnInit(): void {}
    get formControl() {
        return this.form.controls;
    }

    onRowSelect(event) {
        this.selectedRow = {
            firstName: event.data.person.firstName,
            lastName: event.data.person.lastName,
            nationalNo: event.data.person.nationalNo,
            fatherName: event.data.person.fatherName,
            id: event.data.id,
        };
    }
    onDoubleClick() {
        this.contextData.onUserSelect.emit(this.selectedRows);
        this.ref.close();
    }

    onClickSelect() {
        this.contextData.onUserSelect.emit(this.selectedRows);
        this.ref.close();
    }
    onResetFilter() {
        this.form.reset();
        this.tablePagination.resetPagination();
        this.tableData = { data: [], total: 0 };
    }
    onClickFilter() {
        this.loadData();
    }
    onClickClose() {
        this.ref.close();
    }

    loadData = () => {
        const { type, ...formValues } = this.form.value;
        if (
            !Object.values(formValues)
                .map((v) => (v ?? '').toString())
                .join('')
        )
            return;
        this.tableLoading = true;
        this.applicantService
            .postApplicant({...this.form.value,},{
                page: this.tablePagination.page,
                limit: this.tablePagination.limit,
                sort: this.tablePagination.sort,
            })
            .subscribe((res) => {
                this.tableData = res;
                this.tableLoading = false;
            });
    };
    isFormDirty() {
        const { type, ...formValues } = this.form.value;
        if (
            Object.values(formValues)
                .map((v) => (v ?? '').toString())
                .join('') &&
            this.form.dirty
        ) {
            return true;
        } else return false;
    }
}

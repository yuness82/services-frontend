import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { PersonalService } from '@/@services/personal/personal.service';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
    selector: 'aja-resend-personal-selection',
    templateUrl: 'resend-personal-selection.template.html',
    providers: [PersonalService],
})
export class ResendPersonalSelectionModal implements OnInit {
    @Input() organId: string | number;
    @Output() handleClose: EventEmitter<any> = new EventEmitter();
    @Output() handleSelection: EventEmitter<any> = new EventEmitter();

    tableData: any = { data: [], total: 0};
    selectedPersonal: any;
    getDataLoading: boolean = false;
    form: FormGroup;
    tablePagination: PaginationServiceHelper = new PaginationServiceHelper(() => this.getData());

    constructor(private fb: FormBuilder, private personalService: PersonalService) {
        this.form = this.fb.group({
            firstName: [null],
            lastName: [null],
            nationalCode: [null],
        });
    }
    ngOnInit(): void {
        this.getData()
    }

    getData() {
        this.getDataLoading = true;
        this.personalService
            .getAllResendPerson({
                page: this.tablePagination.page,
                limit: this.tablePagination.limit,
            })
            .subscribe((res) => {
                this.getDataLoading = false;
                this.tableData = res;
            });
    }

    handleClick() {
        this.handleSelection.emit(this.selectedPersonal);
        this.handleCancel();
    }

    handleCancel() {
        this.handleClose.emit();
    }
}

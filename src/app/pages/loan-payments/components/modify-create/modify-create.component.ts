import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { LoanPaymentsDataValueModel } from '../../loan-payments-data-model';
import { LoanPaymentsService } from '../../loan-payments.service';
@Component({
    selector: 'aja-loan-payments-modify-create',
    templateUrl: './modify-create.component.html',
})
export class LoanPaymentsModifyCreateComponent implements OnInit {
    fm: FormGroup;
    loanPaymentsId: number = NaN;
    loanPayments;
    data: LoanPaymentsDataValueModel = new LoanPaymentsDataValueModel()
    filterParams: any = null;
    fieldLoanPayments;
    loanRequestId$: any;
    loanRule: any;
    dbCodeId$: any;
    requestStatusId$: any;
    requestTypeId$: any;
    requestTypeCreationId$: any;
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;


    constructor(
        private loanPaymentsService: LoanPaymentsService,
        private messageService: MessageService,
        private baseInfoItemService: BaseInfoItemService,
        private fb: FormBuilder,
        private activatedRoute: ActivatedRoute,
        private router: Router,
    ) {
        this.CreateFormGroupFields();
        this.GetQueryParams();
        this.modifyCreate();
    }

    ngOnInit(): void {
        const param = this.activatedRoute.snapshot.params;
        this.loanPaymentsId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
        this.loanPaymentsService.getAllLoanPayments().subscribe((res) => this.loanPayments = res.data)
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.requestStatus).subscribe((res) => this.loanRequestId$ = res);
        // this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.dbCodeId).subscribe((res) => this.dbCodeId$ = res);
        // this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.requestStatus).subscribe((res) => this.requestStatusId$ = res);
        // this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.requestType).subscribe((res) => this.requestTypeId$ = res);
        // this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.requestTypeCreation).subscribe((res) => this.requestTypeCreationId$ = res);
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const loanPaymentsId = param.id;
        if (!loanPaymentsId)
            this.isAddPage = true;
    }


    CreateFormGroupFields() {
        this.fm = this.fb.group({
            loanRequestId: [null, Validators.required],
            loanVal: [null, Validators.required],
            insurVal: [null, Validators.required],
            payableVal: [null, Validators.required],
            gainVal: [null, Validators.required],
            cmsVal: [null, Validators.required],
            paymentDate: [null, Validators.required],
            paymentStatusId: [null, Validators.required],
            repayDur: [null, Validators.required],
            fisrtInstallDate: [null],
            calculationDate: [null],
            repayMethodDate: [null],
            repayBySurtey: [null],
            repaymentKindId: [null],
            isActive: [true, Validators.required],
            isModifiedRate: [true, Validators.required],

        });
    }

    GetQueryParams(): void {
        this.activatedRoute.params.subscribe((params: Params) => {
            this.loanPaymentsId = params.id;
            if (this.loanPaymentsId) {
                this.getLoanPaymentsById(this.loanPaymentsId);
            }
        });
    }


    getLoanPaymentsById(id: number | string) {
        this.loanPaymentsService.getLoanPaymentsId(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.loanPaymentsId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.loanPaymentsService.editLoanPayments(this.loanPaymentsId, this.fm.value).subscribe((res) => {
            this.messageService.add({
                severity: "success",
                detail: " اطلاعات با موفقیت ویرایش گردید",
            }), this.returnToListPage()
        });
        err =>
            this.messageService.add({
                severity: "error",
                detail: "خطا در ویرایش اطلاعات",
            })
    }

    create(): void {
        this.loanPaymentsService.newLoanPayments(this.fm.value).subscribe((res) => {
            this.messageService.add({
                severity: "success",
                detail: " اطلاعات با موفقیت ثبت گردید",
            }), this.returnToListPage()
        });
        err =>
            this.messageService.add({
                severity: "error",
                detail: "خطا در ثبت اطلاعات",
            })
    }

    createAndAgain(): void {
        this.loanPaymentsService.newLoanPayments(this.fm.value).subscribe((res) => {
            this.messageService.add({
                severity: "success",
                detail: " اطلاعات با موفقیت ثبت گردید",
            })
        });
        err =>
            this.messageService.add({
                severity: "error",
                detail: "خطا در ثبت اطلاعات",
            })
    }
    storeAndAddAgain() {
        this.createAndAgain();
        this.CreateFormGroupFields();
    }

    returnToListPage(): void {
        this.router.navigateByUrl('loan-payments/loan-payments');
    }
}
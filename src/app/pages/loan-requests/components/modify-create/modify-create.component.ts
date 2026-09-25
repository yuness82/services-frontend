import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { LoanRequestsDataValueModel } from '../../loan-requests-data-model';
import { LoanRequestsService } from '../../loan-requests.service';
import { RuleEngineService } from '@/pages/loan-rule/rule-engine/rule-engine.service';
@Component({
    selector: 'aja-loan-requests-modify-create',
    templateUrl: './modify-create.component.html',
})
export class LoanRequestsModifyCreateComponent implements OnInit {
    fm: FormGroup;
    loanRequestsId: number = NaN;
    loanRequests;
    data: LoanRequestsDataValueModel = new LoanRequestsDataValueModel()
    filterParams: any = null;
    fieldLoanRequests;
    loanType$: any;
    loanRule: any;
    dbCodeId$: any;
    requestStatusId$: any;
    requestTypeId$: any;
    requestTypeCreationId$: any;
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;


    constructor(
        private loanRequestsService: LoanRequestsService,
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
        this.loanRequestsId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
        this.loanRequestsService.getAllLoanRequests().subscribe((res) => this.loanRequests = res.data)
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.loanType).subscribe((res) => this.loanType$ = res);
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.dbCodeId).subscribe((res) => this.dbCodeId$ = res);
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.requestStatus).subscribe((res) => this.requestStatusId$ = res);
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.requestType).subscribe((res) => this.requestTypeId$ = res);
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.requestTypeCreation).subscribe((res) => this.requestTypeCreationId$ = res);
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const loanRequestsId = param.id;
        if (!loanRequestsId)
            this.isAddPage = true;
    }


    CreateFormGroupFields() {
        this.fm = this.fb.group({
            requestNo: [null, Validators.required],
            requestDate: [null, Validators.required],
            letterNo: [null, Validators.required],
            personnelNo: [null, Validators.required],
            adoptedPersonCode: [null, Validators.required],
            requestStatusId: [null, Validators.required],
            loanRuleId: [null, Validators.required],//*
            requestAmount: [null, Validators.required],
            requestTypeId: [null, Validators.required],
            requestTypeCreationId: [null, Validators.required],
            calculationDate: [null],
            changeStatusDate: [null],
            loanTypeId: [null, Validators.required],
            dbId: [null, Validators.required],
            dealingCase: [null, Validators.required],
            comment: [null],
            settelmentDate: [null],
            cancelDate: [null],



        });
    }

    GetQueryParams(): void {
        this.activatedRoute.params.subscribe((params: Params) => {
            this.loanRequestsId = params.id;
            if (this.loanRequestsId) {
                this.getLoanRequestsById(this.loanRequestsId);
            }
        });
    }


    getLoanRequestsById(id: number | string) {
        this.loanRequestsService.getLoanRequestsId(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.loanRequestsId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.loanRequestsService.editLoanRequests(this.loanRequestsId, this.fm.value).subscribe((res) => {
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
        this.loanRequestsService.newLoanRequests(this.fm.value).subscribe((res) => {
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
        this.loanRequestsService.newLoanRequests(this.fm.value).subscribe((res) => {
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
        this.router.navigateByUrl('loan-requests/loan-requests');
    }
}
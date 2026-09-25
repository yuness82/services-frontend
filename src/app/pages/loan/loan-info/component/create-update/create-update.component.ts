import { BaseItemId } from '@/@enums/BaseItem.enum';
import { ApiClientService } from '@/@services/api-client.service';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { LoanInfoService } from '@/pages/loan/loan-info/loan-info.service';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { BaseInfoPostPatchResponseModel } from '@/pages/basic-info/basic-info.data-model';
import { PersonelFinderComponent } from '@/components/personel-finder/personel-finder.component';
import { LoanInfoDataValueModel } from '../../interfaces&models/loan-info.data-model';
@Component({
    selector: 'aja-create-update',
    templateUrl: './create-update.component.html',
})
export class CreateUpdateComponent implements OnInit {
    fm: FormGroup;
    loanInfoId: number = NaN;
    loanInfo;
    data: LoanInfoDataValueModel = new LoanInfoDataValueModel()
    filterParams: any = null;
    organizationOwner$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.OrganType);
    fieldLoanInfo;
    loanType$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.loanType);
    loanGroup$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.loanGroup);
    loanCashType$ = this.baseItemService.getAllBaseItemByBaseInfoId(+BaseItemId.loanCashType);
    salaryIncreaseDecrease$ = this.baseItemService.getAllBaseItemByBaseInfoId(+BaseItemId.salaryIncreaseDecrease);

    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;


    constructor(
        //private nonPaymentService: NonPaymentService,
        private loanInfoService: LoanInfoService,
        private messageService: MessageService,
        private baseItemService: BaseInfoItemService,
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
        this.loanInfoId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const loanInfoId = param.id;
        if (!loanInfoId)
            this.isAddPage = true;
    }


    CreateFormGroupFields() {
        this.fm = this.fb.group({
            loanTypeId: [null, Validators.required],
            loanGroupId: [null, Validators.required],
            loanCashTypeId: [null, Validators.required],
            salaryIncreaseDecreaseId: [null, Validators.required],
            fromDate: [null, Validators.required],
            toDate: [null, Validators.required],
            isActive: [true, Validators.required],

        });
    }

    GetQueryParams(): void {
        this.activatedRoute.params.subscribe((params: Params) => {
            this.loanInfoId = params.id;
            if (this.loanInfoId) {
                this.getLoanInfoById(this.loanInfoId);
            }
        });
    }


    getLoanInfoById(id: number | string) {
        this.loanInfoService.getLoanInfoById(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.loanInfoId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.loanInfoService.editLoanInfo(this.loanInfoId, this.fm.value).subscribe((res) => {
            this.messageService.add({
                severity: 'success',
                summary: 'عملیات موفق!',
                detail: 'دوره ویرایش شد!',
                life: 3000,
                key: 'loanInfo-list',
            });
            this.returnToListPage();
        });
    }

    create(): void {
        this.loanInfoService.newLoanInfo(this.fm.value).subscribe((res) => {
            this.returnToListPage();
        });
    }

    createAndAgain(): void {
        this.loanInfoService.newLoanInfo(this.fm.value).subscribe((res) => {
        });
    }
    storeAndAddAgain() {
        this.createAndAgain();
        this.CreateFormGroupFields();
    }

    returnToListPage(): void {
        this.router.navigateByUrl('loan/loan-info');
    }

}
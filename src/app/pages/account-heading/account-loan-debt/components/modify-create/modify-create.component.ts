import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AccountLoanDebtDataValueModel } from '../../account-loan-debt-data-model';
import { AccountLoanDebtService } from '../../account-loan-debt.service';
import { accountTypeId } from '@/@enums/accountType.enum';
@Component({
    selector: 'aja-account-next-year-income-modify-create',
    templateUrl: './modify-create.component.html',
})
export class AccountLoanDebtModifyCreateComponent implements OnInit {
    fm: FormGroup;
    accountLoanDebtId: number = NaN;
    accountLoanDebt;
    data: AccountLoanDebtDataValueModel = new AccountLoanDebtDataValueModel()
    filterParams: any = null;
    fieldAccountLoanDebt;
    accountTypeId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.accountTypeId);
    accountCodeId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.accountCodeId);
    loanType$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.loanType);
    dbCodeId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.dbCodeId);
    installmentDetailsId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.installmentDetailsId);
    paymentKindId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.paymentKindId);
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;


    constructor(
        private accountLoanDebtService: AccountLoanDebtService,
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
        this.accountLoanDebtId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const accountLoanDebtId = param.id;
        if (!accountLoanDebtId)
            this.isAddPage = true;
    }


    CreateFormGroupFields() {
        this.fm = this.fb.group({
            accountTypeId: accountTypeId.accountLoanDebt,
            accountCodeId: [null, Validators.required],
            loanTypeId: [null, Validators.required],
            installmentDetailsId: [null, Validators.required],
            dbCodeId: [null, Validators.required],
            paymentKindId: [null, Validators.required],

        });
    }

    GetQueryParams(): void {
        this.activatedRoute.params.subscribe((params: Params) => {
            this.accountLoanDebtId = params.id;
            if (this.accountLoanDebtId) {
                this.getAccountLoanDebtById(this.accountLoanDebtId);
            }
        });
    }


    getAccountLoanDebtById(id: number | string) {
        this.accountLoanDebtService.getAccountLoanDebtId(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.accountLoanDebtId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.accountLoanDebtService.editAccountLoanDebt(this.accountLoanDebtId, this.fm.value).subscribe((res) => {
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
        this.accountLoanDebtService.newAccountLoanDebt(this.fm.value).subscribe((res) => {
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
        this.accountLoanDebtService.newAccountLoanDebt(this.fm.value).subscribe((res) => {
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
        this.router.navigateByUrl('account-heading/account-loan-debt');
    }
}
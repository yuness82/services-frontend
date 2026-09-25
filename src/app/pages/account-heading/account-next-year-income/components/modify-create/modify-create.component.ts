import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { AccountNextYearIncomeService } from '@/pages/account-heading/account-next-year-income/account-next-year-income.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AccountNextYearIncomeDataValueModel } from '../../account-next-year-income-data-model';
import { accountTypeId } from '@/@enums/accountType.enum';
@Component({
    selector: 'aja-account-next-year-income-modify-create',
    templateUrl: './modify-create.component.html',
})
export class AccountNextYearIncomeModifyCreateComponent implements OnInit {
    fm: FormGroup;
    accountNextYearIncomeId: number = NaN;
    accountNextYearIncome;
    data: AccountNextYearIncomeDataValueModel = new AccountNextYearIncomeDataValueModel()
    filterParams: any = null;
    fieldAccountNextYearIncome;
    accountTypeId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.accountTypeId);
    accountCodeId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.accountCodeId);
    loanType$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.loanType);
    dbCodeId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.dbCodeId);
    installmentDetailsId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.installmentDetailsId);
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;


    constructor(
        private accountNextYearIncomeService: AccountNextYearIncomeService,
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
        this.accountNextYearIncomeId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const accountNextYearIncomeId = param.id;
        if (!accountNextYearIncomeId)
            this.isAddPage = true;
    }


    CreateFormGroupFields() {
        this.fm = this.fb.group({
            accountTypeId: accountTypeId.accountNextYearIncome,
            accountCodeId: [null, Validators.required],
            loanTypeId: [null, Validators.required],
            installmentDetailsId: [null, Validators.required],
            dbCodeId: [null, Validators.required],
            accountYear: [null, Validators.required],

        });
    }

    GetQueryParams(): void {
        this.activatedRoute.params.subscribe((params: Params) => {
            this.accountNextYearIncomeId = params.id;
            if (this.accountNextYearIncomeId) {
                this.getAccountNextYearIncomeById(this.accountNextYearIncomeId);
            }
        });
    }


    getAccountNextYearIncomeById(id: number | string) {
        this.accountNextYearIncomeService.getAccountNextYearIncomeId(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.accountNextYearIncomeId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.accountNextYearIncomeService.editAccountNextYearIncome(this.accountNextYearIncomeId, this.fm.value).subscribe((res) => {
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
        this.accountNextYearIncomeService.newAccountNextYearIncome(this.fm.value).subscribe((res) => {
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
        this.accountNextYearIncomeService.newAccountNextYearIncome(this.fm.value).subscribe((res) => {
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
        this.router.navigateByUrl('account-heading/account-next-year-income');
    }
}
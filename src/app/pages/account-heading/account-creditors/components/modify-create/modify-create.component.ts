import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AccountCreditorsDataValueModel } from '../../account-creditors-data-model';
import { AccountCreditorsService } from '../../account-creditors.service';
import { accountTypeId } from '@/@enums/accountType.enum';
@Component({
    selector: 'aja-account-next-year-income-modify-create',
    templateUrl: './modify-create.component.html',
})
export class AccountCreditorsModifyCreateComponent implements OnInit {
    fm: FormGroup;
    accountCreditorsId: number = NaN;
    accountCreditors;
    data: AccountCreditorsDataValueModel = new AccountCreditorsDataValueModel()
    filterParams: any = null;
    fieldAccountCreditors;
    accountTypeId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.accountTypeId);
    accountCodeId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.accountCodeId);
    loanType$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.loanType);
    dbCodeId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.dbCodeId);
    installmentDetailsId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.installmentDetailsId);
    paymentKindId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.paymentKindId);
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;


    constructor(
        private accountCreditorsService: AccountCreditorsService,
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
        this.accountCreditorsId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const accountCreditorsId = param.id;
        if (!accountCreditorsId)
            this.isAddPage = true;
    }


    CreateFormGroupFields() {
        this.fm = this.fb.group({
            accountTypeId: accountTypeId.accountCreditors,
            accountCodeId: [null, Validators.required],
            loanTypeId: [null, Validators.required],
            dbCodeId: [null, Validators.required],
            personalNo: [null, Validators.required],

        });
    }

    GetQueryParams(): void {
        this.activatedRoute.params.subscribe((params: Params) => {
            this.accountCreditorsId = params.id;
            if (this.accountCreditorsId) {
                this.getAccountCreditorsById(this.accountCreditorsId);
            }
        });
    }


    getAccountCreditorsById(id: number | string) {
        this.accountCreditorsService.getAccountCreditorsId(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.accountCreditorsId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.accountCreditorsService.editAccountCreditors(this.accountCreditorsId, this.fm.value).subscribe((res) => {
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
        this.accountCreditorsService.newAccountCreditors(this.fm.value).subscribe((res) => {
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
        this.accountCreditorsService.newAccountCreditors(this.fm.value).subscribe((res) => {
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
        this.router.navigateByUrl('account-heading/account-creditors');
    }
}
import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { AccountPaybleValService } from '@/pages/account-heading/account-payble-val/account-payble-val.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AccountPaybleValDataValueModel } from '../../account-payble-val-data-model';
import { accountTypeId } from '@/@enums/accountType.enum';
@Component({
    selector: 'aja-account-payble-val-modify-create',
    templateUrl: './modify-create.component.html',
})
export class AccountPaybleValModifyCreateComponent implements OnInit {
    fm: FormGroup;
    accountPaybleValId: number = NaN;
    accountPaybleVal;
    data: AccountPaybleValDataValueModel = new AccountPaybleValDataValueModel()
    filterParams: any = null;
    fieldAccountPaybleVal;
    accountTypeId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.accountTypeId);
    accountCodeId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.accountCodeId);
    loanType$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.loanType);
    dbCodeId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.dbCodeId);
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;


    constructor(
        private accountPaybleValService: AccountPaybleValService,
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
        this.accountPaybleValId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const accountPaybleValId = param.id;
        if (!accountPaybleValId)
            this.isAddPage = true;
    }


    CreateFormGroupFields() {
        this.fm = this.fb.group({
            accountTypeId: accountTypeId.accountPayableVal,
            accountCodeId: [null, Validators.required],
            loanTypeId: [null, Validators.required],
            dbCodeId: [null, Validators.required],
        });
    }

    GetQueryParams(): void {
        this.activatedRoute.params.subscribe((params: Params) => {
            this.accountPaybleValId = params.id;
            if (this.accountPaybleValId) {
                this.getAccountPaybleValById(this.accountPaybleValId);
            }
        });
    }


    getAccountPaybleValById(id: number | string) {
        this.accountPaybleValService.getAccountPaybleValId(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.accountPaybleValId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.accountPaybleValService.editAccountPaybleVal(this.accountPaybleValId, this.fm.value).subscribe((res) => {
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
        this.accountPaybleValService.newAccountPaybleVal(this.fm.value).subscribe((res) => {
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
        this.accountPaybleValService.newAccountPaybleVal(this.fm.value).subscribe((res) => {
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
        this.router.navigateByUrl('account-heading/account-payble-val');
    }
}
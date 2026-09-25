import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { AuthorizationService } from '@/pages/licensing/authorization/authorization.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AuthorizationDataValueModel } from '../../authorization-data-model';
import { accountTypeId } from '@/@enums/accountType.enum';
@Component({
    selector: 'aja-authorization-modify-create',
    templateUrl: './modify-create.component.html',
})
export class AuthorizationModifyCreateComponent implements OnInit {
    fm: FormGroup;
    authorizationId: number = NaN;
    authorization;
    data: AuthorizationDataValueModel = new AuthorizationDataValueModel()
    filterParams: any = null;
    fieldAuthorization;
    accountTypeId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.accountTypeId);
    accountCodeId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.accountCodeId);
    loanType$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.loanType);
    dbCodeId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.dbCodeId);
    installmentDetailsId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.installmentDetailsId);
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;


    constructor(
        private authorizationService: AuthorizationService,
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
        this.authorizationId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const authorizationId = param.id;
        if (!authorizationId)
            this.isAddPage = true;
    }


    CreateFormGroupFields() {
        this.fm = this.fb.group({
            authorizationNo: [null, Validators.required],
            letterNo: [null, Validators.required],
            fromDate: [null, Validators.required],
            toDate: [null, Validators.required],
            employeeCode: [null, Validators.required],
            loanTypeId: [null, Validators.required],
            comment: [null],
        });
    }

    GetQueryParams(): void {
        this.activatedRoute.params.subscribe((params: Params) => {
            this.authorizationId = params.id;
            if (this.authorizationId) {
                this.getAuthorizationById(this.authorizationId);
            }
        });
    }


    getAuthorizationById(id: number | string) {
        this.authorizationService.getAuthorizationId(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.authorizationId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.authorizationService.editAuthorization(this.authorizationId, this.fm.value).subscribe((res) => {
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
        this.authorizationService.newAuthorization(this.fm.value).subscribe((res) => {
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
        this.authorizationService.newAuthorization(this.fm.value).subscribe((res) => {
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
        this.router.navigateByUrl('licensing/authorization');
    }
}
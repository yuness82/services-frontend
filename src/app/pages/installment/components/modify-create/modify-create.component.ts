import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { InstallmentDataValueModel } from '../../installment-data-model';
import { InstallmentService } from '../../installment.service';
@Component({
    selector: 'aja-installment-modify-create',
    templateUrl: './modify-create.component.html',
})
export class InstallmentModifyCreateComponent implements OnInit {
    fm: FormGroup;
    installmentId: number = NaN;
    installment;
    data: InstallmentDataValueModel = new InstallmentDataValueModel()
    filterParams: any = null;
    fieldInstallment;
    loanRequestId$: any;
    loanRule: any;
    dbCodeId$: any;
    requestStatusId$: any;
    requestTypeId$: any;
    requestTypeCreationId$: any;
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;


    constructor(
        private installmentService: InstallmentService,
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
        this.installmentId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
        this.installmentService.getAllInstallment().subscribe((res) => this.installment = res.data)
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.requestStatus).subscribe((res) => this.loanRequestId$ = res);
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const installmentId = param.id;
        if (!installmentId)
            this.isAddPage = true;
    }


    CreateFormGroupFields() {
        this.fm = this.fb.group({
            arrangeInstalmentPeriodId: [null],
            instalNo: [null, Validators.required],
            instalValue: [null, Validators.required],
            mainValue: [null, Validators.required],
            gainValue: [null, Validators.required],
            cmsValue: [null, Validators.required],
            insuranceValue: [null, Validators.required],
            deuDate: [null, Validators.required],
        });
    }

    GetQueryParams(): void {
        this.activatedRoute.params.subscribe((params: Params) => {
            this.installmentId = params.id;
            if (this.installmentId) {
                this.getInstallmentById(this.installmentId);
            }
        });
    }


    getInstallmentById(id: number | string) {
        this.installmentService.getInstallmentId(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.installmentId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.installmentService.editInstallment(this.installmentId, this.fm.value).subscribe((res) => {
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
        this.installmentService.newInstallment(this.fm.value).subscribe((res) => {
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
        this.installmentService.newInstallment(this.fm.value).subscribe((res) => {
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
        this.router.navigateByUrl('installment/installment');
    }
}
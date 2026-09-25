import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ArrangeInstallmentPeriodDataValueModel } from '../../arrange-installment-period-data-model';
import { ArrangeInstallmentPeriodService } from '../../arrange-installment-period.service';
@Component({
    selector: 'aja-arrange-installment-period-modify-create',
    templateUrl: './modify-create.component.html',
})
export class ArrangeInstallmentPeriodModifyCreateComponent implements OnInit {
    fm: FormGroup;
    arrangeInstallmentPeriodId: number = NaN;
    arrangeInstallmentPeriod;
    data: ArrangeInstallmentPeriodDataValueModel = new ArrangeInstallmentPeriodDataValueModel()
    filterParams: any = null;
    fieldArrangeInstallmentPeriod;
    loanRequestId$: any;
    loanRule: any;
    dbCodeId$: any;
    requestStatusId$: any;
    requestTypeId$: any;
    requestTypeCreationId$: any;
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;


    constructor(
        private arrangeInstallmentPeriodService: ArrangeInstallmentPeriodService,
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
        this.arrangeInstallmentPeriodId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
        this.arrangeInstallmentPeriodService.getAllArrangeInstallmentPeriod().subscribe((res) => this.arrangeInstallmentPeriod = res.data)
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.requestStatus).subscribe((res) => this.loanRequestId$ = res);
        // this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.dbCodeId).subscribe((res) => this.dbCodeId$ = res);
        // this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.requestStatus).subscribe((res) => this.requestStatusId$ = res);
        // this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.requestType).subscribe((res) => this.requestTypeId$ = res);
        // this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.requestTypeCreation).subscribe((res) => this.requestTypeCreationId$ = res);
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const arrangeInstallmentPeriodId = param.id;
        if (!arrangeInstallmentPeriodId)
            this.isAddPage = true;
    }


    CreateFormGroupFields() {
        this.fm = this.fb.group({
            paymentId: [null],
            instalval: [null, Validators.required],
            mainValue: [null, Validators.required],
            gainValue: [null, Validators.required],
            cmsValue: [null, Validators.required],
            insurValue: [null, Validators.required],
            startDate: [null, Validators.required],
            endDate: [null, Validators.required],
            periodNo: [null, Validators.required],

        });
    }

    GetQueryParams(): void {
        this.activatedRoute.params.subscribe((params: Params) => {
            this.arrangeInstallmentPeriodId = params.id;
            if (this.arrangeInstallmentPeriodId) {
                this.getArrangeInstallmentPeriodById(this.arrangeInstallmentPeriodId);
            }
        });
    }


    getArrangeInstallmentPeriodById(id: number | string) {
        this.arrangeInstallmentPeriodService.getArrangeInstallmentPeriodId(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.arrangeInstallmentPeriodId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.arrangeInstallmentPeriodService.editArrangeInstallmentPeriod(this.arrangeInstallmentPeriodId, this.fm.value).subscribe((res) => {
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
        this.arrangeInstallmentPeriodService.newArrangeInstallmentPeriod(this.fm.value).subscribe((res) => {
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
        this.arrangeInstallmentPeriodService.newArrangeInstallmentPeriod(this.fm.value).subscribe((res) => {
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
        this.router.navigateByUrl('arrange-installment-period/arrange-installment-period');
    }
}
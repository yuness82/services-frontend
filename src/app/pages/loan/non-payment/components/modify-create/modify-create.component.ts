import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { NonPaymentService } from '@/pages/loan/non-payment/non-payment.service';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { NonPaymentDataValueModel } from '../../non-payment.data-model';
@Component({
    selector: 'aja-non-payment-modify-create',
    templateUrl: './modify-create.component.html',
})
export class NonPaymentModifyCreateComponent implements OnInit {
    fm: FormGroup;
    nonPaymentId: number = NaN;
    nonPayment;
    data: NonPaymentDataValueModel = new NonPaymentDataValueModel()
    filterParams: any = null;
    organizationOwner$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.OrganType);
    fieldNonPayment;
    listCourses$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.loanType);
    listCourseId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.nonPaymentGroup);
    employeeTypeId$ = this.baseItemService.getAllBaseItemByBaseInfoId(+BaseItemId.employeeTypeId);
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;


    constructor(
        private nonPaymentService: NonPaymentService,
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
        this.nonPaymentId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const nonPaymentId = param.id;
        if (!nonPaymentId)
            this.isAddPage = true;
    }


    CreateFormGroupFields() {
        this.fm = this.fb.group({
            suspendGroupId: [null, Validators.required],
            loanTypeId: [null, Validators.required],
            fromDate: [null, Validators.required],
            toDate: [null, Validators.required],
            isActive: [true, Validators.required],
            personalNo: [null, Validators.required],
            comment: [null],

        });
    }

    GetQueryParams(): void {
        this.activatedRoute.params.subscribe((params: Params) => {
            this.nonPaymentId = params.id;
            if (this.nonPaymentId) {
                this.getNonPaymentById(this.nonPaymentId);
            }
        });
    }


    getNonPaymentById(id: number | string) {
        this.nonPaymentService.getNonPaymentById(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.nonPaymentId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.nonPaymentService.editNonPayment(this.nonPaymentId, this.fm.value).subscribe((res) => {
            this.messageService.add({
                severity: "success",
                detail: " اطلاعات با موفقیت ویرایش گردید",
            }),this.returnToListPage() 
            });
            err =>
                this.messageService.add({
                    severity: "error",
                    detail: "خطا در ویرایش اطلاعات",
                })
    }



    create(): void {
        this.nonPaymentService.newNonPayment(this.fm.value).subscribe((res) => {
            this.messageService.add({
                severity: "success",
                detail: " اطلاعات با موفقیت ثبت گردید",
            }),this.returnToListPage() 
            });
            err =>
                this.messageService.add({
                    severity: "error",
                    detail: "خطا در ثبت اطلاعات",
                })
    }

    createAndAgain(): void {
        this.nonPaymentService.newNonPayment(this.fm.value).subscribe((res) => {
        });
    }
    storeAndAddAgain() {
        this.createAndAgain();
        this.CreateFormGroupFields();
    }

    returnToListPage(): void {
        this.router.navigateByUrl('loan/non-payment');
    }

}
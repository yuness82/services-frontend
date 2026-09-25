import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { RuleStopInstallmentDeductMonthService } from '@/pages/loan-rule/rule-stop-installment-deduct-month/rule-stop-installment-deduct-month.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { RuleStopInstallmentDeductMonthDataValueModel } from '../../rule-stop-installment-deduct-month.data-model';
@Component({
    selector: 'aja-rule-stop-installment-deduct-month-modify-create',
    templateUrl: './modify-create.component.html',
})
export class RuleStopInstallmentDeductMonthModifyCreateComponent implements OnInit {
    fm: FormGroup;
    ruleStopInstallmentDeductMonthId: number = NaN;
    ruleStopInstallmentDeductMonth;
    data: RuleStopInstallmentDeductMonthDataValueModel = new RuleStopInstallmentDeductMonthDataValueModel()
    filterParams: any = null;

    fieldRuleStopInstallmentDeductMonth;
    month$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.month);
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;


    constructor(
        private ruleStopInstallmentDeductMonthService: RuleStopInstallmentDeductMonthService,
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
        this.ruleStopInstallmentDeductMonthId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const ruleStopInstallmentDeductMonthId = param.id;
        if (!ruleStopInstallmentDeductMonthId)
            this.isAddPage = true;
    }


    CreateFormGroupFields() {
        this.fm = this.fb.group({
            lnRuleId: [null, Validators.required],
            monthId: [null, Validators.required],
            isDeleted: [true, Validators.required],
        });
    }

    GetQueryParams(): void {
        this.activatedRoute.params.subscribe((params: Params) => {
            this.ruleStopInstallmentDeductMonthId = params.id;
            if (this.ruleStopInstallmentDeductMonthId) {
                this.getRuleStopInstallmentDeductMonthById(this.ruleStopInstallmentDeductMonthId);
            }
        });
    }


    getRuleStopInstallmentDeductMonthById(id: number | string) {
        this.ruleStopInstallmentDeductMonthService.getRuleStopInstallmentDeductMonthId(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.ruleStopInstallmentDeductMonthId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.ruleStopInstallmentDeductMonthService.editRuleStopInstallmentDeductMonth(this.ruleStopInstallmentDeductMonthId, this.fm.value).subscribe((res) => {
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
        this.ruleStopInstallmentDeductMonthService.newRuleStopInstallmentDeductMonth(this.fm.value).subscribe((res) => {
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
        this.ruleStopInstallmentDeductMonthService.newRuleStopInstallmentDeductMonth(this.fm.value).subscribe((res) => {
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
        this.router.navigateByUrl('loan-rule-engine/rule-stop-installment-deduct-month');
    }


}
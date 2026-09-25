import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RuleFeeRateDataValueModel } from '../../rule-fee-rate.data-model';
import { RuleFeeRateService } from '../../rule-fee-rate.service';
import { VariableCategoryService } from '@/@services/variable-category/variable-category.service';
import { map } from 'rxjs';
import { VariableCategory } from '@/@enums/VariableCategory.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { BaseItemId } from '@/@enums/BaseItem.enum';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
@Component({
    selector: 'aja-rule-Fee-rate-modify-create',
    templateUrl: './modify-create.component.html',
})
export class RuleFeeRateModifyCreateComponent implements OnInit {
    ruleFeeRateId: number = NaN;
    ruleFeeRate;
    data: RuleFeeRateDataValueModel = new RuleFeeRateDataValueModel()
    filterParams: any = null;
    fieldRuleFeeRate;
    isAddPage: boolean = false;
    feeRepayMethod;
    feeFrmId: any;
    repayFee: any[];
    repayFeeValue: boolean;
    month: any;
    feeHasInstalNo: any[];


    constructor(
        private ruleFeeRateService: RuleFeeRateService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService,
        private fb: FormBuilder,
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private variableCategory: VariableCategoryService,
        private baseInfoItemService: BaseInfoItemService,
        private loanRuleFormService: LoanRuleFormService,

    ) {
        this.modifyCreate();
        this.repayFee = [{ label: 'ثابت', value: true }, { label: 'متغیر', value: false }];
        this.feeHasInstalNo = [{ label: 'بله', value: true }, { label: 'خیر', value: false }];

    }

    get step6() {
        return this.loanRuleFormService.step_6 as FormGroup
    }

    get ruleFeeRateForm() {
        return this.loanRuleFormService.ruleFeeRate as FormGroup
    }


    ngOnInit(): void {
        this.hasFee();
    }

    fetchDreopdoens() {
        this.variableCategory.getAllByCategory(+VariableCategory.CmsFrmld).subscribe((res) => this.feeFrmId = res);
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.gainRepayMethod).subscribe((res) => this.feeRepayMethod = res)
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.month).subscribe((res) => this.month = res)
    }
    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const ruleFeeRateId = param.id;
        if (!ruleFeeRateId)
            this.isAddPage = true;
    }

    btnCheck() {
        if (this.step6.controls.btn_1.value == false)
            this.repayFeeValue = false;
        else
            this.repayFeeValue = true;
    }

    hasFee() {
        this.confirmationService.confirm({
            message: "آیا وام دارای کارمزد است؟",
            key: "feeDialog",

            accept: () => {
                const param = this.activatedRoute.snapshot.params;
                this.ruleFeeRateId = param.id;
                this.activatedRoute.queryParams.subscribe((qParams) => {
                    this.filterParams = qParams;
                });
                this.fetchDreopdoens();
                this.btnCheck();
                this.step6.enable();
                this.ruleFeeRateForm.enable();
                this.step6.get('hasFee').setValue(true);
            },
            reject: () => {
                this.step6.disable();
                this.ruleFeeRateForm.disable();
                this.step6.get('hasFee').setValue(false);
                this.router.navigate(['loan-rule-engine/rule-document-type/create']);
            }
        });
    }

    repayFeeValueChange(event: any) {
        this.repayFeeValue = event.value;
        if (this.repayFeeValue == false) {
            this.step6.controls.yearlyFeeMonthId.reset();
        }
        else {
            this.step6.controls.firstFeeRepayTimeId.reset();
        }
    }

    returnToListPage(event: Event) {
        this.confirmationService.confirm({
            target: event.target,
            message: 'آیا از ترک صفحه مطمئن هستید؟',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: "بله",
            rejectLabel: "خیر",
            accept: () => {
                this.router.navigateByUrl('loan-rule-engine/rule-engine');
                this.loanRuleFormService.resetAllForms()
            },
            reject: () => {
            }
        });
    }
    nextPage() {
        this.router.navigate(['loan-rule-engine/rule-document-type/create']);
    }

    prevPage() {
        this.router.navigate(['loan-rule-engine/rule-gain-rate/create']);
    }

}
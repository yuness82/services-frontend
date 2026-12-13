import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { RuleEngineService } from '@/pages/loan-rule/rule-engine/rule-engine.service';
import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RuleEngineDataValueModel } from '../../rule-engine-model';
import { VariableCategoryService } from '@/@services/variable-category/variable-category.service';
import { map } from 'rxjs';
import { LoanRuleComponent } from '@/pages/loan-rule/loan-rule.component';
import { VariableCategory } from '@/@enums/VariableCategory.enum';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
@Component({
    selector: 'aja-rule-engine-show',
    templateUrl: './show.component.html',
})
export class RuleEngineShowComponent implements OnInit {
    ruleEngineTypeId: number = NaN;
    ruleEngineId;
    data: RuleEngineDataValueModel = new RuleEngineDataValueModel()
    params: any = null;
    isAddPage: boolean = false;
    loanValFrm: any;
    repayDurFrmId: any;
    repayPowerFrmId: any;
    loanType: any;
    paymentMethod: any;
    settlemnt: any[];
    settlemntvalue: boolean;
    loanAmount: any[];
    loanAmountValue: boolean;
    repayMethod: any[];
    repayMethodValue: boolean;
    needMorage: any[];
    needMorageValue: boolean;
    hasPenalty: any[];
    hasPenaltyValue: boolean;
    penaltyFrmId: any;



    constructor(
        private ruleEngineService: RuleEngineService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService,
        private baseInfoItemService: BaseInfoItemService,
        private fb: FormBuilder,
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private variableCategory: VariableCategoryService,
        private loanRuleComponent: LoanRuleComponent,
        private loanRuleFormService: LoanRuleFormService,
    ) {
        this.params = {
            operation: this.getRequestedParamValue('operation'),
        }
        this.modifyCreate();
        this.settlemnt = [{ label: 'بر اساس سن', value: true }, { label: 'بر اساس سنوات', value: false }];
        this.loanAmount = [{ label: 'مبلغ ثابت', value: true }, { label: 'مبلغ متغیر', value: false }];
        this.repayMethod = [{ label: 'متغیر', value: true }, { label: 'ثابت', value: false }];
        this.needMorage = [{ label: 'بله', value: true }, { label: 'خیر', value: false }];
        this.hasPenalty = [{ label: 'بله', value: true }, { label: 'خیر', value: false }];
    }

    getRequestedParamValue(paramName) {
        return this.activatedRoute.snapshot.params[paramName]
    }

    get step1(): FormGroup {
        return this.loanRuleFormService.step_1 as FormGroup
    }

    ngOnInit(): void {
        if (this.params.operation === "show")
            this.step1.disable();
        else if (this.params.operation === "edit")
            this.step1.enable();
        this.fetchDropdowns();
        this.getRuleEngineById();
    }


    fetchDropdowns() {
        this.variableCategory.getAllByCategory(+VariableCategory.LnValueFrmId).subscribe((res) => this.loanValFrm = res);
        this.variableCategory.getAllByCategory(+VariableCategory.RepayDurFrmId).subscribe((res) => this.repayDurFrmId = res);
        this.variableCategory.getAllByCategory(+VariableCategory.RepayPowerFrmId).subscribe((res) => this.repayPowerFrmId = res);
        this.variableCategory.getAllByCategory(+VariableCategory.PenaltyFrmld).subscribe((res) => this.penaltyFrmId = res);
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.loanType).subscribe((res) => this.loanType = res)
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.paymentMethod).subscribe((res) => this.paymentMethod = res)
    }

    getRuleEngineById() {
        this.loanRuleFormService.loadConfiguration(Number(this.ruleEngineId)).subscribe(res => {
            this.step1.patchValue(res)
            this.loanRuleFormService.step_3.patchValue(res);
            this.loanRuleFormService.step_4.patchValue(res);
            this.loanRuleFormService.step_5.patchValue(res);
            this.loanRuleFormService.step_6.patchValue(res);
            this.loanRuleFormService.step_7.patchValue(res);
            this.btnCheck();
        });

    }

    btnCheck() {
        if (this.step1.controls.maxPersonAge.value == null) {
            this.step1.patchValue({ btn_1: false })
            this.settlemntvalue = false;
        }
        else {
            this.step1.patchValue({ btn_1: true })
            this.settlemntvalue = true;
        }

        if (this.step1.controls.lnValFrmId.value == null) {
            this.step1.patchValue({ btn_2: true })
            this.loanAmountValue = true;
        }
        else {
            this.step1.patchValue({ btn_2: false })
            this.loanAmountValue = false;
        }

        if (this.step1.controls.repayDurFrmId.value == null) {
            this.step1.patchValue({ btn_3: false })
            this.repayMethodValue = false;
        }
        else {
            this.step1.patchValue({ btn_3: true })
            this.repayMethodValue = true;
        }
        if (this.step1.controls.needMorage.value == false)
            this.needMorageValue = false;
        else
            this.needMorageValue = true;
        if (this.step1.controls.hasPenalty.value == false)
            this.hasPenaltyValue = false;
        else
            this.hasPenaltyValue = true;
    }

    settlemntChange(event: any) {
        this.settlemntvalue = event.value;
        if (this.settlemntvalue == false) {
            this.step1.controls.maxPersonAge.reset();
        }
        else {
            this.step1.controls.maxYearsOfServiceForMale.reset();
            this.step1.controls.maxYearsOfServiceForFemale.reset();
        }
    }

    loanAmountChange(event: any) {
        this.loanAmountValue = event.value;
        if (this.loanAmountValue == false) {
            this.step1.controls.maxLnVal.reset();
        }
        else {
            this.step1.controls.lnValFrmId.reset();
        }
    }

    repaymethodChange(event: any) {
        this.repayMethodValue = event.value
        if (this.repayMethodValue == false) {
            this.step1.controls.repayDurFrmId.reset();
        }
        else {
            this.step1.controls.monthNo.reset();
        }
    }

    needMorageChange(event: any) {
        this.needMorageValue = event.value
        if (this.needMorageValue == false) {
            this.step1.controls.needMorageRate.reset();
        }
    }

    hasPenaltyChange(event: any) {
        this.hasPenaltyValue = event.value
        if (this.hasPenaltyValue == false) {
            this.step1.controls.penaltyFrmId.reset();
        }
    }



    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        this.ruleEngineId = param.id;
        if (!this.ruleEngineId)
            this.isAddPage = true;
    }

    nextPage() {
        this.router.navigate([`loan-rule-engine/rule-installment-periods/${this.params.operation}/${this.ruleEngineId}`]);
        return;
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
                this.loanRuleFormService.resetAllForms();
            },
            reject: () => {
            }
        });
    }


}
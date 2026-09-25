import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RuleGainRateDataValueModel } from '../../rule-gain-rate.data-model';
import { RuleGainRateService } from '../../rule-gain-rate.service';
import { VariableCategoryService } from '@/@services/variable-category/variable-category.service';
import { map } from 'rxjs';
import { VariableCategory } from '@/@enums/VariableCategory.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { BaseItemId } from '@/@enums/BaseItem.enum';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
@Component({
    selector: 'aja-rule-Gain-rate-modify-create',
    templateUrl: './modify-create.component.html',
})
export class RuleGainRateModifyCreateComponent implements OnInit {
    ruleGainRateId: number = NaN;
    ruleGainRate;
    data: RuleGainRateDataValueModel = new RuleGainRateDataValueModel()
    filterParams: any = null;
    fieldRuleGainRate;
    isAddPage: boolean = false;
    gainRepayMethod;
    gainFrmId: any;
    repayGain: any[];
    repayGainValue: boolean;
    month: any;
    gainHasInstalNo: any[];


    constructor(
        private ruleGainRateService: RuleGainRateService,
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
        this.repayGain = [{ label: 'ثابت', value: true }, { label: 'متغیر', value: false }];
        this.gainHasInstalNo = [{ label: 'بله', value: true }, { label: 'خیر', value: false }];

    }

    get step5() {
        return this.loanRuleFormService.step_5 as FormGroup
    }

    get ruleGainRateForm() {
        return this.loanRuleFormService.ruleGainRate as FormGroup
    }


    ngOnInit(): void {
        this.hasGain();
    }

    getRuleGainRateId() {
        this.ruleGainRateService.getRuleGainRateById(this.ruleGainRateId).subscribe(res => { this.step5.patchValue(res) });
    }

    fetchDreopdoens() {
        this.variableCategory.getAllByCategory(+VariableCategory.GainFrmId).subscribe((res) => this.gainFrmId = res);
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.gainRepayMethod).subscribe((res) => this.gainRepayMethod = res)
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.month).subscribe((res) => this.month = res)
    }
    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const ruleGainRateId = param.id;
        if (!ruleGainRateId)
            this.isAddPage = true;
    }

    btnCheck() {
        if (this.step5.controls.btn_1.value == false)
            this.repayGainValue = false;
        else
            this.repayGainValue = true;
    }

    repayGainValueChange(event: any) {
        this.repayGainValue = event.value
        if (this.repayGainValue == false) {
            this.step5.controls.yearlyGainMonthId.reset();
        }
        else {
            this.step5.controls.firstGainRepayTimeId.reset();
        }
    }

    hasGain() {
        this.confirmationService.confirm({
            message: "آیا وام دارای سود است؟",
            key: "gainDialog",

            accept: () => {
                const param = this.activatedRoute.snapshot.params;
                this.ruleGainRateId = param.id;
                this.activatedRoute.queryParams.subscribe((qParams) => {
                    this.filterParams = qParams;
                });
                this.fetchDreopdoens();
                this.btnCheck();
                this.step5.enable();
                this.ruleGainRateForm.enable()
                this.step5.get('hasGain').setValue(true);
            },
            reject: () => {
                this.step5.disable();
                this.ruleGainRateForm.disable();
                this.step5.get('hasGain').setValue(false);
                this.router.navigate(['loan-rule-engine/rule-fee-rate/create']);
            }
        });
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
        this.router.navigate(['loan-rule-engine/rule-fee-rate/create']);
    }

    prevPage() {
        this.router.navigate(['loan-rule-engine/loan-insurance/create']);
    }

}
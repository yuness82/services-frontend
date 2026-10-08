import { RecruitmentStatusEnum } from '@/@enums/RecruitmentStatus.enum';
import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { IFormStructure } from '@/components/dynamic-filter/form.type';
import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RuleGainRateDataValueModel, RuleGainRateFilter } from '../../rule-gain-rate.data-model';
import { ActivatedRoute, Router } from '@angular/router';
import { RuleGainRateService } from '../../rule-gain-rate.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { VariableCategoryService } from '@/@services/variable-category/variable-category.service';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
import { VariableCategory } from '@/@enums/VariableCategory.enum';
import { BaseItemId } from '@/@enums/BaseItem.enum';
@Component({
    selector: 'aja-list',
    templateUrl: './list.component.html',
})
export class RuleGainRateListComponent implements OnInit {
    ruleGainRateId: number = NaN;
    ruleGainRate;
    data: RuleGainRateDataValueModel = new RuleGainRateDataValueModel()
    params: any = null;
    fieldRuleGainRate;
    isAddPage: boolean = false;
    gainRepayMethod;
    gainFrmId: any;
    repayGain: any[];
    repayGainValue: boolean;
    gainHasInstalNo: any[];
    operation: any;


    constructor(
        private ruleGainRateService: RuleGainRateService,
        private confirmationService: ConfirmationService,
        private messageService: MessageService,
        private fb: FormBuilder,
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private variableCategory: VariableCategoryService,
        private baseInfoItemService: BaseInfoItemService,
        private loanRuleFormService: LoanRuleFormService,

    ) {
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
      this.showEdit();
    }

    hasGain(){
        if (this.step5.controls.hasGain.value == true){
            this.fetchDreopdoens();
            this.fetchData();
        }
        else {
            this.messageService.add({
                severity: "success",
                detail: "وام دارای سود نمیباشد",
            })
        }
    }

    hasGainCheck() {
        this.confirmationService.confirm({
            message: "آیا وام دارای سود است؟",
            key: "gainDialog",

            accept: () => {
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
                this.router.navigate([`loan-rule-engine/rule-fee-rate/${this.operation}/${this.ruleGainRateId}`]);
            }
        });
    }

    fetchDreopdoens() {
        this.variableCategory.getAllByCategory(+VariableCategory.GainFrmId).subscribe((res) => this.gainFrmId = res);
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.gainRepayMethod).subscribe((res) => this.gainRepayMethod = res)
    }

    fetchData() {
        if (this.loanRuleFormService.configurationRevision && Number(this.loanRuleFormService.loanRuleId) === Number(this.ruleGainRateId)) return;
        this.ruleGainRateService.getRuleGainRateById(this.ruleGainRateId).subscribe(res => {
            this.ruleGainRateForm.patchValue(res);
            this.btnCheck();
        })
    }

    btnCheck() {
        if (this.step5.controls.yearlyGainMonthId.value == null) {
            this.step5.patchValue({ btn_1: false })
            this.repayGainValue = false;
        }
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
    showEdit() {
        this.params = this.activatedRoute.snapshot.params;
        this.ruleGainRateId = this.params.id;
        this.operation = this.params.operation;
        if (this.operation === "show"){
            this.hasGain();
            this.step5.disable();
            this.ruleGainRateForm.disable();
        }
        else if(this.operation === "edit")
            this.hasGainCheck();
    }

    repayInsuranceValueChange(event: any) {
        this.repayGainValue = event.value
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
        this.router.navigate([`loan-rule-engine/rule-fee-rate/${this.operation}/${this.ruleGainRateId}`]);
    }

    prevPage() {
        this.router.navigate([`loan-rule-engine/loan-insurance/${this.operation}/${this.ruleGainRateId}`]);
    }
}

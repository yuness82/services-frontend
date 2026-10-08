import { RecruitmentStatusEnum } from '@/@enums/RecruitmentStatus.enum';
import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { RuleFeeRateService } from '../../rule-fee-rate.service';
import { IFormStructure } from '@/components/dynamic-filter/form.type';
import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RuleFeeRateDataValueModel, RuleFeeRateFilter } from '../../rule-fee-rate.data-model';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BaseItemId } from '@/@enums/BaseItem.enum';
import { VariableCategory } from '@/@enums/VariableCategory.enum';
import { VariableCategoryService } from '@/@services/variable-category/variable-category.service';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
@Component({
    selector: 'aja-list',
    templateUrl: './list.component.html',
})
export class RuleFeeRateListComponent implements OnInit {
    ruleFeeRateId: number = NaN;
    ruleFeeRate;
    data: RuleFeeRateDataValueModel = new RuleFeeRateDataValueModel()
    params: any = null;
    operation: any;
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
        // this.showEdit();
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
        this.showEdit();
    }

    hasFee() {
        if (this.step6.controls.hasFee.value == true) {
            this.fetchDreopdoens();
            this.fetchData();
        }
        else {
            this.messageService.add({
                severity: "success",
                detail: "وام دارای کارمزد نمیباشد",
            })
        }
        this.step6.disable();
        this.ruleFeeRateForm.disable();
    }

    hasFeeCheck() {
        this.confirmationService.confirm({
            message: "آیا وام دارای کارمزد است؟",
            key: "feeDialog",

            accept: () => {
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
                this.router.navigate([`loan-rule-engine/rule-document-type/${this.operation}/${this.ruleFeeRateId}`]);
            }
        });
    }

    fetchData() {
        if (this.loanRuleFormService.configurationRevision && Number(this.loanRuleFormService.loanRuleId) === Number(this.ruleFeeRateId)) return;
        this.ruleFeeRateService.getRuleFeeRateById(this.ruleFeeRateId).subscribe((res) => {
            this.ruleFeeRateForm.patchValue(res)
            this.btnCheck();
        });
    }


    fetchDreopdoens() {
        this.variableCategory.getAllByCategory(+VariableCategory.CmsFrmld).subscribe((res) => this.feeFrmId = res);
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.gainRepayMethod).subscribe((res) => this.feeRepayMethod = res)
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.month).subscribe((res) => this.month = res)
    }
    showEdit() {
        this.params = this.activatedRoute.snapshot.params;
        this.ruleFeeRateId = this.params.id;
        this.operation = this.params.operation;
        if (this.params.operation === "show") {
            this.hasFee();
        }
        if (this.params.operation === "edit") {
            this.hasFeeCheck();
            this.step6.enable();
            this.ruleFeeRateForm.enable();
        }

    }

    btnCheck() {
        if (this.step6.controls.yearlyFeeMonthId.value == null) {
            this.step6.patchValue({ btn_1: false })
            this.repayFeeValue = false;
        }
        else
            this.repayFeeValue = true;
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
        this.router.navigate([`loan-rule-engine/rule-document-type/${this.operation}/${this.ruleFeeRateId}`]);
    }

    prevPage() {
        this.router.navigate([`loan-rule-engine/rule-gain-rate/${this.operation}/${this.ruleFeeRateId}`]);
    }
}

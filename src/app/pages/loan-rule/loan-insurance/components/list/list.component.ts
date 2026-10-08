import { RecruitmentStatusEnum } from '@/@enums/RecruitmentStatus.enum';
import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { LoanInsuranceService } from '../../loan-insurance.service';
import { IFormStructure } from '@/components/dynamic-filter/form.type';
import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { LoanInsuranceDataValueModel, LoanInsuranceFilter } from '../../loan-insurance-model';
import { ActivatedRoute, Router } from '@angular/router';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { BaseItemId } from '@/@enums/BaseItem.enum';
import { LoanRuleComponent } from '@/pages/loan-rule/loan-rule.component';
import { FormBuilder, FormGroup } from '@angular/forms';
import { VariableCategoryService } from '@/@services/variable-category/variable-category.service';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
import { VariableCategory } from '@/@enums/VariableCategory.enum';
import { map } from 'rxjs';
import { RuleLoanTypeSharedInsuranceService } from '@/pages/loan-rule/rule-loan-type-shared-insurance/rule-loan-type-shared-insurance.service';
@Component({
    selector: 'aja-list',
    templateUrl: './list.component.html',
})
export class LoanInsuranceListComponent implements OnInit {
    fm: FormGroup;
    loanInsuranceTypeId: number = NaN;
    loanInsuranceId;
    data: LoanInsuranceDataValueModel = new LoanInsuranceDataValueModel()
    params: any = null;
    fieldLoanInsurance;
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;
    formulaName: any;
    loanType: any;
    month: any;
    insurance: any[];
    insuranceValue: boolean;
    insuranceRepay: any[];
    insuranceRepayValue: boolean;
    operation: any;

    constructor(
        private ruleLoanTypeSharedInsuranceService: RuleLoanTypeSharedInsuranceService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService,
        private baseInfoItemService: BaseInfoItemService,
        private fb: FormBuilder,
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private variableCategory: VariableCategoryService,
        private ruleComponent: LoanRuleComponent,
        private loanRuleFormService: LoanRuleFormService,


    ) {
        this.insurance = [{ label: 'مبلغ ثابت', value: false }, { label: 'فرمول', value: true }];
        this.insuranceRepay = [{ label: 'کسر از مبلغ کل وام', value: true }, { label: 'در یافت در اولین سود', value: false }];

    }

    get step4() {
        return this.loanRuleFormService.step_4 as FormGroup
    }

    get loanTypeSharedFrom() {
        return this.loanRuleFormService.ruleLoanTypeSharedInsurance as FormGroup
    }

    ngOnInit(): void {
        this.showEdit()
    }

    hasInsurance() {
        if (this.step4.controls.hasInsur.value == true) {
            this.fetchDropdowns();
            this.fetchData();
        }
        else {
            this.messageService.add({
                severity: "success",
                detail: "وام دارای بیمه نمیباشد",
            })
        }
    }

    hasInsuranceCheck() {
        this.confirmationService.confirm({
            message: "آیا وام دارای بیمه است؟",
            key: "insuranceDialog",
            accept: () => {
                this.fetchDropdowns();
                this.btnCheck();
                this.step4.enable();
                this.loanTypeSharedFrom.enable();
                this.step4.controls.hasInsur.patchValue(true);
            },
            reject: () => {
                this.step4.disable();
                this.loanTypeSharedFrom.disable();
                this.step4.controls.hasInsur.patchValue(false);
                this.router.navigate([`loan-rule-engine/rule-gain-rate/${this.operation}/${this.loanInsuranceId}`]);
            }
        });
    }
    fetchData() {
        if (this.loanRuleFormService.configurationRevision && Number(this.loanRuleFormService.loanRuleId) === Number(this.loanInsuranceId)) return;
        this.ruleLoanTypeSharedInsuranceService.getRuleLoanTypeSharedInsuranceId(this.loanInsuranceId).subscribe({
            next: (res) => {
                this.loanTypeSharedFrom.patchValue({ loanTypeId: res.data.map(s => s.loanTypeId) });
            }
        })
        this.btnCheck()
    }
    fetchDropdowns() {
        this.variableCategory.getAllByCategory(+VariableCategory.InsurFixVal).pipe(map((res) => res)).subscribe((res) => this.formulaName = res);
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.loanType).subscribe((res) => this.loanType = res)
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.month).subscribe((res) => this.month = res)
    }


    btnCheck() {
        if (this.step4.controls.insurFrmId.value == null)
            this.insuranceValue = false;
        else
            this.insuranceValue = true;

        if (this.step4.controls.insuranceRepayMethod.value == false)
            this.insuranceRepayValue = false;
        else
            this.insuranceRepayValue = true;

    }
    insuranceChange(event: any) {
        this.insuranceValue = event.value
        if (this.insuranceValue == false) {
            this.step4.controls.lnValFrmId.reset();
        }
        else {
            this.step4.controls.insurFixVal.reset();
        }
    }

    insuranceRepayChange(event: any) {
        this.insuranceRepayValue = event.value

    }

    showEdit() {
        this.params = this.activatedRoute.snapshot.params;
        this.loanInsuranceId = this.params.id;
        this.operation = this.params.operation;
        if (this.params.operation === "show") {
            this.hasInsurance();
            this.step4.disable();
            this.loanTypeSharedFrom.disable();
        }
        else if (this.params.operation === "edit")
            this.hasInsuranceCheck();
    }

    nextPage() {
        this.router.navigate([`loan-rule-engine/rule-gain-rate/${this.operation}/${this.loanInsuranceId}`]);
    }

    prevPage() {
        this.router.navigate([`loan-rule-engine/loan-condition/${this.operation}/${this.loanInsuranceId}`]);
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
}

import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { LoanInsuranceDataValueModel } from '../../loan-insurance-model';
import { VariableCategoryService } from '@/@services/variable-category/variable-category.service';
import { map } from 'rxjs';
import { LoanComponent } from '@/pages/loan/loan.component';
import { LoanInsuranceService } from '../../loan-insurance.service';
import { LoanRuleComponent } from '@/pages/loan-rule/loan-rule.component';
import { VariableCategory } from '@/@enums/VariableCategory.enum';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
@Component({
    selector: 'aja-loan-insurance-modify-create',
    templateUrl: './modify-create.component.html',
})
export class LoanInsuranceModifyCreateComponent implements OnInit {
    fm: FormGroup;
    loanInsuranceTypeId: number = NaN;
    loanInsuranceId;
    data: LoanInsuranceDataValueModel = new LoanInsuranceDataValueModel()
    filterParams: any = null;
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

    constructor(
        private loanInsuranceService: LoanInsuranceService,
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
        this.modifyCreate();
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
        this.hasInsurance();
        this.getLoanInsuranceById();
    }

    fetchDropdowns() {
        this.variableCategory.getAllByCategory(+VariableCategory.InsurFixVal).pipe(map((res) => res)).subscribe((res) => this.formulaName = res);
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.loanType).subscribe((res) => this.loanType = res)
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.month).subscribe((res) => this.month = res)
    }

    getLoanInsuranceById() {
        this.loanInsuranceService.getLoanInsuranceId(this.loanInsuranceId).subscribe(res => { this.step4.patchValue(res) });
    }

    btnCheck() {
        if (this.step4.controls.btn_1.value == false)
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

    hasInsurance() {
        this.confirmationService.confirm({
            message: "آیا وام دارای بیمه است؟",
            key: "insuranceDialog",

            accept: () => {
                const param = this.activatedRoute.snapshot.params;
                this.loanInsuranceId = param.id;
                this.activatedRoute.queryParams.subscribe((qParams) => {
                    this.filterParams = qParams;
                });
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
                this.router.navigate(['loan-rule-engine/rule-gain-rate/create']);
            }
        });
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const loanInsuranceId = param.id;
        if (!loanInsuranceId)
            this.isAddPage = true;
    }

    nextPage() {
        this.router.navigate(['loan-rule-engine/rule-gain-rate/create']);
    }

    prevPage() {
        this.router.navigate(['loan-rule-engine/loan-condition/create']);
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
import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { RuleInstallmentPeriodsService } from '@/pages/loan-rule/rule-installment-periods/rule-installment-periods.service';
import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RuleInstallmentPeriodsDataValueModel } from '../../rule-installment-periods-model';
import { VariableCategoryService } from '@/@services/variable-category/variable-category.service';
import { map } from 'rxjs';
import { VariableCategory } from '@/@enums/VariableCategory.enum';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
@Component({
    selector: 'aja-rule-installment-periods-modify-create',
    templateUrl: './modify-create.component.html',
})
export class RuleInstallmentPeriodsModifyCreateComponent implements OnInit {
    ruleInstallmentPeriodsTypeId: number = NaN;
    ruleInstallmentPeriodsId;
    data: RuleInstallmentPeriodsDataValueModel = new RuleInstallmentPeriodsDataValueModel()
    filterParams: any = null;
    isAddPage: boolean = false;
    instalFrmId: any;
    firstInstalFrmId: any;
    mainInstalFrmId: any;
    mainFirstInstalFrmId: any;
    insurInstalFrmId: any;
    insurFirstInstalFrmId: any;
    gainInstalFrmId: any;
    gainFirstInstalFrmId: any;
    feeInstalFrmId: any;
    feeFirstInstalFrmId: any;
    allFrm: any;

    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private variableCategory: VariableCategoryService,
        private confirmationService: ConfirmationService,
        private loanRuleFormService: LoanRuleFormService,
        private ruleInstallmentPeriodsService: RuleInstallmentPeriodsService
    ) {
        this.modifyCreate();
    }
    get step2() {
        return this.loanRuleFormService.Master as FormGroup
    }

    get itmes(): FormArray {
        return this.loanRuleFormService.ruleInstallmentPeriods as FormArray
    }

    ngOnInit(): void {
        const param = this.activatedRoute.snapshot.params;
        this.ruleInstallmentPeriodsId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
        this.fetchDropdowns();
        this.getRuleInstallmentPeriodsById;
    }


    fetchDropdowns() {
        this.variableCategory.getAllVariableCategory().pipe(map((res) => res.data))
            .subscribe((res) => {
                this.allFrm = res;
                this.instalFrmId = this.allFrm.filter(s => s.categoryId == VariableCategory.InstalFrmlId);
                this.firstInstalFrmId = this.allFrm.filter(s => s.categoryId == VariableCategory.FirstInstalFrmlId);
                this.mainInstalFrmId = this.allFrm.filter(s => s.categoryId == VariableCategory.MainInstalFrmlId);
                this.mainFirstInstalFrmId = this.allFrm.filter(s => s.categoryId == VariableCategory.MainFirstInstalFrmlId);
                this.insurInstalFrmId = this.allFrm.filter(s => s.categoryId == VariableCategory.InsurInstalFrmlId);
                this.insurFirstInstalFrmId = this.allFrm.filter(s => s.categoryId == VariableCategory.InsurFirstInstalFrmlId);
                this.gainInstalFrmId = this.allFrm.filter(s => s.categoryId == VariableCategory.GainInstalFrmlId);
                this.gainFirstInstalFrmId = this.allFrm.filter(s => s.categoryId == VariableCategory.GainFirstInstalFrmlId);
                this.feeInstalFrmId = this.allFrm.filter(s => s.categoryId == VariableCategory.CmsInstalFrmlId);
                this.feeFirstInstalFrmId = this.allFrm.filter(s => s.categoryId == VariableCategory.CmsFirstInstalFrmlId);
            });
    }

    getRuleInstallmentPeriodsById() {
        this.ruleInstallmentPeriodsService.getRuleInstallmentPeriodsId(this.ruleInstallmentPeriodsId).subscribe(res => { this.step2.patchValue(res) });
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const ruleInstallmentPeriodsId = param.id;
        if (!ruleInstallmentPeriodsId)
            this.isAddPage = true;
    }

    addPeriod() {
        const indexVal = this.itmes.length;
        this.loanRuleFormService.addPeriod(indexVal);
    }

    removePeriod(index: number) {
        this.loanRuleFormService.removePeriod(index);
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
        this.router.navigate(['loan-rule-engine/loan-condition/create']);
    }

    prevPage() {
        this.router.navigate(['loan-rule-engine/rule-engine/create']);
    }

}
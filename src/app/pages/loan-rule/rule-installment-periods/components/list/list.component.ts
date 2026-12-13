import { RecruitmentStatusEnum } from '@/@enums/RecruitmentStatus.enum';
import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { RuleInstallmentPeriodsService } from '../../rule-installment-periods.service';
import { IFormStructure } from '@/components/dynamic-filter/form.type';
import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RuleInstallmentPeriodsDataValueModel, RuleInstallmentPeriodsFilter } from '../../rule-installment-periods-model';
import { ActivatedRoute, Router } from '@angular/router';
import { FormArray, FormGroup } from '@angular/forms';
import { VariableCategoryService } from '@/@services/variable-category/variable-category.service';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
import { VariableCategory } from '@/@enums/VariableCategory.enum';
import { map } from 'rxjs';
@Component({
    selector: 'aja-list',
    templateUrl: './list.component.html',
})
export class RuleInstallmentPeriodsListComponent implements OnInit {
    ruleInstallmentPeriodsTypeId: number = NaN;
    ruleInstallmentPeriodsId;
    data: RuleInstallmentPeriodsDataValueModel = new RuleInstallmentPeriodsDataValueModel()
    params: any = null;
    fieldRuleInstallmentPeriods;
    addEditValueInfo: FormGroup;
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
    sorted: any[] = [];
    isViewModel = true;
    add = true



    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private variableCategory: VariableCategoryService,
        private loanRuleFormService: LoanRuleFormService,
        private ruleInstallmentPeriodsService: RuleInstallmentPeriodsService,
        private confirmationService: ConfirmationService,
    ) {
        this.params = {
            operation: this.getRequestedParamValue('operation'),
        }
        this.modifyCreate();
    }

    getRequestedParamValue(paramName) {
        return this.activatedRoute.snapshot.params[paramName]
    }

    get step2() {
        return this.loanRuleFormService.Master as FormGroup
    }

    get itmes(): FormArray {
        return this.loanRuleFormService.ruleInstallmentPeriods as FormArray
    }

    ngOnInit(): void {
        this.fetchDropdowns();
        this.fetchData();
    }

    fetchData() {
        if (this.loanRuleFormService.configurationRevision && Number(this.loanRuleFormService.loanRuleId) === Number(this.ruleInstallmentPeriodsId)) return;
        this.ruleInstallmentPeriodsService.getRuleInstallmentPeriodsId(this.ruleInstallmentPeriodsId).subscribe({
            next: (res) => {
                this.sorted = res.data.sort((a, b) => a.periodNo - b.periodNo);
                this.showPeriod(this.sorted);
            }
        })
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

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        this.ruleInstallmentPeriodsId = param.id;
        if (!this.ruleInstallmentPeriodsId)
            this.isAddPage = true;
        if(this.params.operation === "edit")
            this.isViewModel = false;
    }

    addPeriod() {
        const indexVal = this.itmes.length;
        this.loanRuleFormService.addPeriod(indexVal);
    }

    removePeriod(index: number) {
        this.loanRuleFormService.removePeriod(index);
    }

    showPeriod(sorted: any) {
        for (const sort of sorted) {
            if (this.loanRuleFormService.ruleInstallmentPeriods.value.length < sorted.length)
                this.loanRuleFormService.addPeriod(sort.periodNo);
            this.step2.controls.ruleInstallmentPeriods.patchValue(sorted);
            if (this.params.operation === "show")
                this.step2.disable();
            else if (this.params.operation === "edit")
                this.step2.enable();
            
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
        this.router.navigate([`loan-rule-engine/loan-condition/${this.params.operation}/${this.ruleInstallmentPeriodsId}`]);
    }

    prevPage() {
        this.router.navigate([`loan-rule-engine/rule-engine/${this.params.operation}/${this.ruleInstallmentPeriodsId}`]);
    }
}

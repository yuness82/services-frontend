import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { LoanConditionService } from '../../loan-condition.service';
import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { LoanConditionDataValueModel } from '../../loan-condition.data-model';
import { AttributeDefinitionComponent } from '@/pages/basic-info/attribute-definition/attribute-definition.component';
import { AttributeDefinitionService } from '@/pages/basic-info/attribute-definition/attribute-definition.service';
import { count, map, toArray } from 'rxjs';
import { VariablesService } from '@/pages/formula-management/variables/variables.service';
import { VariableTypeEnum } from '@/pages/formula-management/formula/enums/variable-type.enum';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
import { RuleEngineShowComponent } from '@/pages/loan-rule/rule-engine/components/show/show.component';
@Component({
    selector: 'aja-list',
    templateUrl: './list.component.html',
})
export class LoanConditionListComponent implements OnInit {
    loanConditionId: number = NaN;
    loanCondition;
    data: LoanConditionDataValueModel = new LoanConditionDataValueModel()
    params: any = null;
    fieldLoanCondition;
    attributeDefinitionId;
    isAddPage: boolean = false;
    operators;
    loanConditionById;
    sorted: any[] = [];
    isViewModel = true;


    constructor(
        private messageService: MessageService,
        private confirmationService: ConfirmationService,
        private attributeDefinitionService: AttributeDefinitionService,
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private variableService: VariablesService,
        private loanRuleFormService: LoanRuleFormService,
        private loanConditionServis: LoanConditionService,
        private ruleEngineShowComponent: RuleEngineShowComponent,




    ) {
        this.params = {
            operation: this.getRequestedParamValue('operation'),
        }
        this.modifyCreate();
    }

    getRequestedParamValue(paramName) {
        return this.activatedRoute.snapshot.params[paramName]
    }

    get step3() {
        return this.loanRuleFormService.Master as FormGroup
    }


    get items(): FormArray {
        return this.loanRuleFormService.loanCondition as FormArray
    }

    get step_loanRule() {
        return this.loanRuleFormService.step_3 as FormGroup
    }

    addCondition() {
        this.loanRuleFormService.addCondition();
    }

    showCondition(sorted: any) {
        for (const sort of sorted) {
            if (this.loanRuleFormService.loanCondition.value.length < sorted.length)
                this.loanRuleFormService.addCondition();
            this.step3.controls.loanCondition.patchValue(sorted)
            if (this.params.operation === "show")
                this.step3.disable();
            else if (this.params.operation === "edit")
                this.step3.enable();
        }
    }

    ngOnInit(): void {
        if (this.params.operation === "edit") {
            this.step_loanRule.enable();
            this.isViewModel = false
        }
        else if (this.params.operation === "show")
            this.step_loanRule.disable();
        this.attributeDefinitionType();
        this.loadOperators();
        this.fetchData();
    }

    fetchData() {
        if (this.loanRuleFormService.configurationRevision && Number(this.loanRuleFormService.loanRuleId) === Number(this.loanConditionId)) return;
        this.loanConditionServis.getLoanConditionById(this.loanConditionId).subscribe({
            next: (res) => {
                this.sorted = res.data.sort();
                this.showCondition(this.sorted);
            }
        })
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        this.loanConditionId = param.id;
        if (!this.loanConditionId)
            this.isAddPage = true;
    }

    attributeDefinitionType() {
        this.attributeDefinitionService.getAllAttributeDefinition().pipe(map((res: any) => res.data))
            .subscribe(res => this.attributeDefinitionId = res)
    }

    loadOperators() {
        this.variableService.getAllByTypeId(VariableTypeEnum.Operator)
            .subscribe((res) => this.operators = res)
    }

    removeCondition(index: number) {
        this.loanRuleFormService.removeCondition(index);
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
        this.router.navigate([`loan-rule-engine/loan-insurance/${this.params.operation}/${this.loanConditionId}`]);
    }

    prevPage() {
        this.router.navigate([`loan-rule-engine/rule-installment-periods/${this.params.operation}/${this.loanConditionId}`]);
    }

}

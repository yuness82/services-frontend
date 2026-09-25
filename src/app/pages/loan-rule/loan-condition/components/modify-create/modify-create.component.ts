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
import { map } from 'rxjs';
import { VariablesService } from '@/pages/formula-management/variables/variables.service';
import { VariableTypeEnum } from '@/pages/formula-management/formula/enums/variable-type.enum';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
import { RuleEngineShowComponent } from '@/pages/loan-rule/rule-engine/components/show/show.component';
@Component({
    selector: 'aja-loan-condition-modify-create',
    templateUrl: './modify-create.component.html',
})
export class LoanConditionModifyCreateComponent implements OnInit {
    loanConditionId: number = NaN;//
    loanCondition;
    data: LoanConditionDataValueModel = new LoanConditionDataValueModel()
    filterParams: any = null;
    fieldLoanCondition;
    attributeDefinitionId;
    isAddPage: boolean = false;
    operators;
    loanConditionById;
    sorted: any;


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
        this.modifyCreate();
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

    ngOnInit(): void {
        const param = this.activatedRoute.snapshot.params;
        this.loanConditionId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
        this.loanConditionById = this.loanRuleFormService.step_1.value.id;

        this.attributeDefinitionType();
        this.loadOperators();
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const loanConditionId = param.id;
        if (!loanConditionId)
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
        this.router.navigate(['loan-rule-engine/loan-insurance/create']);
    }

    prevPage() {
        this.router.navigate(['loan-rule-engine/rule-installment-periods/create']);
    }

}

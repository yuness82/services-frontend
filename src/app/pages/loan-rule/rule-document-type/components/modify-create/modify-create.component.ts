import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { RuleDocumentTypeService } from '@/pages/loan-rule/rule-document-type/rule-document-type.service';
import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RuleDocumentTypeDataValueModel } from '../../rule-document-type-data-model';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
@Component({
    selector: 'aja-rule-loan-type-need-settlement-modify-create',
    templateUrl: './modify-create.component.html',
})
export class RuleDocumentTypeModifyCreateComponent implements OnInit {
    ruleDocumentTypeId;
    ruleDocumentType;
    data: RuleDocumentTypeDataValueModel = new RuleDocumentTypeDataValueModel()
    filterParams: any = null;
    fieldRuleDocumentType;
    isAddPage: boolean = false;
    isGoodLn: any[];
    isGoodLnvalue: boolean;
    monthsList = []


    constructor(
        private ruleDocumentTypeService: RuleDocumentTypeService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService,
        private baseInfoItemService: BaseInfoItemService,
        private fb: FormBuilder,
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private loanRuleFormService: LoanRuleFormService,

    ) {
        this.modifyCreate();
        this.isGoodLn = [{ label: 'فعال', value: true }, { label: 'غیر فعال', value: false }];
    }

    get months() {
        return this.loanRuleFormService.ruleStopInstallmentDeductMonth as FormGroup
    }

    get organs() {
        return this.loanRuleFormService.loanRuleAuthorizedOrgan as FormGroup
    }

    get step7() {
        return this.loanRuleFormService.step_7 as FormGroup
    }

    ngOnInit(): void {
        const param = this.activatedRoute.snapshot.params;
        this.ruleDocumentTypeId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
        this.btnCheck();
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.month).subscribe(res => { this.monthsList = res })
    }

    btnCheck() {
        if (this.step7.controls.isGoodLn.value == true)
            this.isGoodLnvalue = true;
        else
            this.isGoodLnvalue = false;
    }

    isGoodLnChange(event: any) {
        this.isGoodLnvalue = event.value
        if (this.isGoodLnvalue == false) {
            this.step7.controls.goodLnMinMembershipFee.reset();
            this.step7.controls.goodLnMinFunds.reset();
        }
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const ruleDocumentTypeId = param.id;
        if (!ruleDocumentTypeId)
            this.isAddPage = true;
    }


    nextPage() {
        this.router.navigate(['loan-rule-engine/rule-remain-installment-settlment/create']); 
        console.log("form:" , this.organs.value);
               
    }

    prevPage() {
        this.router.navigate(['loan-rule-engine/rule-fee-rate/create']);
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
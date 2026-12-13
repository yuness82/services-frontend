import { RecruitmentStatusEnum } from '@/@enums/RecruitmentStatus.enum';
import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { RuleDocumentTypeService } from '../../rule-document-type.service';
import { IFormStructure } from '@/components/dynamic-filter/form.type';
import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RuleDocumentTypeDataValueModel, RuleDocumentTypeFilter } from '../../rule-document-type-data-model';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
import { RuleStopInstallmentDeductMonthComponent } from '@/pages/loan-rule/rule-stop-installment-deduct-month/rule-stop-installment-deduct-month.component';
import { RuleStopInstallmentDeductMonthService } from '@/pages/loan-rule/rule-stop-installment-deduct-month/rule-stop-installment-deduct-month.service';
@Component({
    selector: 'aja-list',
    templateUrl: './list.component.html',
})
export class RuleDocumentTypeListComponent implements OnInit {
    ruleDocumentTypeId;
    ruleDocumentType;
    data: RuleDocumentTypeDataValueModel = new RuleDocumentTypeDataValueModel()
    params: any = null;
    operator: any;
    fieldRuleDocumentType;
    isAddPage: boolean = false;
    isGoodLn: any[];
    isGoodLnvalue: boolean;
    monthsList = []


    constructor(
        private ruleDocumentTypeService: RuleDocumentTypeService,
        private ruleStopInstallmentDeductMonth: RuleStopInstallmentDeductMonthService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService,
        private baseInfoItemService: BaseInfoItemService,
        private fb: FormBuilder,
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private loanRuleFormService: LoanRuleFormService,

    ) {
        this.showEdit();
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
        this.btnCheck();
        this.fetchData();
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.month).subscribe(res => { this.monthsList = res })
    }


    fetchData() {
        if (this.loanRuleFormService.configurationRevision && Number(this.loanRuleFormService.loanRuleId) === Number(this.ruleDocumentTypeId)) return;
        this.ruleStopInstallmentDeductMonth.getRuleStopInstallmentDeductMonthId(this.ruleDocumentTypeId).subscribe({
            next: (res) => {
                this.loanRuleFormService.ruleStopInstallmentDeductMonth.patchValue({ monthId: res.data.map(s => s.monthId) })
            }
        })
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

    showEdit() {
        this.params = this.activatedRoute.snapshot.params;
        this.ruleDocumentTypeId = this.params.id;
        this.operator = this.params.operator;
        if (this.operator === "show") {
            this.months.disable();
            this.organs.disable();
            this.step7.disable();
        }
        else if(this.operator === "edit"){
            this.months.enable();
            this.organs.enable();
            this.step7.enable();
        }

    }


    nextPage() {
        this.router.navigate([`loan-rule-engine/rule-remain-installment-settlment/${this.operator}/${this.ruleDocumentTypeId}`]);
        console.log("form:", this.organs.value);

    }

    prevPage() {
        this.router.navigate([`loan-rule-engine/rule-fee-rate/${this.operator}/${this.ruleDocumentTypeId}`]);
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


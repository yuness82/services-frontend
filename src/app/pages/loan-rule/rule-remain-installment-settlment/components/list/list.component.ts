import { RecruitmentStatusEnum } from '@/@enums/RecruitmentStatus.enum';
import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { RuleRemainInstallmentSettlmentService } from '../../rule-remain-installment-settlment.service';
import { IFormStructure } from '@/components/dynamic-filter/form.type';
import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RuleRemainInstallmentSettlmentDataValueModel, RuleRemainInstallmentSettlmentFilter } from '../../rule-remain-installment-settlment.data-model';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { BaseItemId } from '@/@enums/BaseItem.enum';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
import { RuleStopInstallmentSettlmentService } from '@/pages/loan-rule/rule-stop-installment-settlment/rule-stop-installment-settlment.service';
import { RuleLoanTypeNeedSettlementService } from '@/pages/loan-rule/rule-loan-type-need-settlement/rule-loan-type-need-settlement.service';
import { RuleLoanTypeNeedDeductRemainService } from '@/pages/loan-rule/rule-loan-type-need-deduct-remain/rule-loan-type-need-deduct-remain.service';
@Component({
    selector: 'aja-list',
    templateUrl: './list.component.html',
})
export class RuleRemainInstallmentSettlmentListComponent implements OnInit {
    InstallmentSettlmentId: number = NaN;
    data: RuleRemainInstallmentSettlmentDataValueModel = new RuleRemainInstallmentSettlmentDataValueModel()
    params: any = null;
    operator: any;
    fieldRuleRemainInstallmentSettlmentMonth;
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;
    installment: any;
    loanType: any;

    constructor(
        private messageService: MessageService,
        private confirmationService: ConfirmationService,
        private baseInfoItemService: BaseInfoItemService,
        private fb: FormBuilder,//
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private loanRuleFormService: LoanRuleFormService,
        private ruleRemainInstallmentSettlmentService: RuleRemainInstallmentSettlmentService,
        private ruleStopInstallmentSettlmentService: RuleStopInstallmentSettlmentService,
        private ruleLoanTypeNeedSettlementService: RuleLoanTypeNeedSettlementService,
        private ruleLoanTypeNeedDeductRemainService: RuleLoanTypeNeedDeductRemainService,

    ) {
        this.showEdit();
    }

    get ruleLoanTypeNeedDeductRemain() {
        return this.loanRuleFormService.ruleLoanTypeNeedDeductRemain as FormGroup
    }
    get ruleLoanTypeNeedSettlement() {
        return this.loanRuleFormService.ruleLoanTypeNeedSettlement as FormGroup
    }
    get ruleStopInstallmentSettlment() {
        return this.loanRuleFormService.ruleStopInstallmentSettlment as FormGroup
    }
    get ruleRemainInstallmentSettlment() {
        return this.loanRuleFormService.ruleRemainInstallmentSettlment as FormGroup
    }

    ngOnInit(): void {
        this.fetchDropdowns();
        this.fetchData();

    }

    fetchDropdowns() {
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.installment).subscribe((res) => this.installment = res)
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.loanType).subscribe((res) => this.loanType = res)
    }

    fetchData() {
        if (this.loanRuleFormService.configurationRevision && Number(this.loanRuleFormService.loanRuleId) === Number(this.InstallmentSettlmentId)) return;
        this.ruleLoanTypeNeedDeductRemainService.getRuleLoanTypeNeedDeductRemainId(this.InstallmentSettlmentId).subscribe({
            next: (res) => {
                this.ruleLoanTypeNeedDeductRemain.patchValue({ loanTypeId: res.data.map(s => s.loanTypeId) })
            }
        })
        this.ruleLoanTypeNeedSettlementService.getRuleLoanTypeNeedSettlementId(this.InstallmentSettlmentId).subscribe({
            next: (res) => {
                this.ruleLoanTypeNeedSettlement.patchValue({ loanTypeId: res.data.map(s => s.loanTypeId) })
            }
        })
        this.ruleStopInstallmentSettlmentService.getRuleStopInstallmentSettlmentById(this.InstallmentSettlmentId).subscribe({
            next: (res) => {
                this.ruleStopInstallmentSettlment.patchValue({ installmentId: res.data.map(s => s.installmentId) })
            }
        })
        this.ruleRemainInstallmentSettlmentService.getRuleRemainInstallmentSettlmentId(this.InstallmentSettlmentId).subscribe({
            next: (res) => {
                this.ruleRemainInstallmentSettlment.patchValue({ installmentId: res.data.map(s => s.installmentId) })
            }
        })

    }

    showEdit() {
        this.params = this.activatedRoute.snapshot.params;
        this.InstallmentSettlmentId = this.params.id;
        this.operator = this.params.operator;
        if (this.operator === "show") {
            this.ruleLoanTypeNeedDeductRemain.disable();
            this.ruleLoanTypeNeedSettlement.disable();
            this.ruleStopInstallmentSettlment.disable();
            this.ruleRemainInstallmentSettlment.disable();
        }
        else if(this.operator === "edit"){
            this.ruleLoanTypeNeedDeductRemain.enable();
            this.ruleLoanTypeNeedSettlement.enable();
            this.ruleStopInstallmentSettlment.enable();
            this.ruleRemainInstallmentSettlment.enable();
        }
    }


    nextPage() {
        this.router.navigate([`loan-rule-engine/rule-surety/${this.operator}/${this.InstallmentSettlmentId}`]);
    }

    prevPage() {
        this.router.navigate([`loan-rule-engine/rule-document-type/${this.operator}/${this.InstallmentSettlmentId}`]);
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

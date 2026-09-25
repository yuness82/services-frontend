import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { RuleRemainInstallmentSettlmentService } from '@/pages/loan-rule/rule-remain-installment-settlment/rule-remain-installment-settlment.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RuleRemainInstallmentSettlmentDataValueModel } from '../../rule-remain-installment-settlment.data-model';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
@Component({
    selector: 'aja-rule-remain-installment-settlment-modify-create',
    templateUrl: './modify-create.component.html',
})
export class RuleRemainInstallmentSettlmentModifyCreateComponent implements OnInit {
    InstallmentSettlmentId: number = NaN;
    data: RuleRemainInstallmentSettlmentDataValueModel = new RuleRemainInstallmentSettlmentDataValueModel()
    filterParams: any = null;
    fieldRuleRemainInstallmentSettlmentMonth;
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;
    installment: any;
    loanType: any;

    constructor(
        private ruleRemainInstallmentSettlmentService: RuleRemainInstallmentSettlmentService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService,
        private baseInfoItemService: BaseInfoItemService,
        private fb: FormBuilder,//
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private loanRuleFormService: LoanRuleFormService,

    ) {
        this.modifyCreate();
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
        const param = this.activatedRoute.snapshot.params;
        this.InstallmentSettlmentId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });

        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.installment).subscribe((res) => this.installment = res)
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.loanType).subscribe((res) => this.loanType = res)

    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const ruleRemainInstallmentSettlmentId = param.id;
        if (!ruleRemainInstallmentSettlmentId)
            this.isAddPage = true;
    }


    nextPage() {
        this.router.navigate(['loan-rule-engine/rule-surety/create']);
    }

    prevPage() {
        this.router.navigate(['loan-rule-engine/rule-document-type/create']);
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
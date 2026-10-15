import { RecruitmentStatusEnum } from '@/@enums/RecruitmentStatus.enum';
import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { RuleSuretyService } from '../../rule-surety.service';
import { RuleDraftValidationError } from '@/pages/loan-rule/prior-loan-selection';
import { IFormStructure } from '@/components/dynamic-filter/form.type';
import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { filter } from 'rxjs';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { RuleSuretyDataValueModel } from '../../rule-surety.data-model';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
import { RuleSurteyPersonnelStatusService } from '@/pages/loan-rule/rule-surtey-personnel-status/rule-surtey-personnel-status.service';
@Component({
    selector: 'aja-list',
    templateUrl: './list.component.html',
})
export class RuleSuretyListComponent implements OnInit {
    ruleSuretyId: number = NaN;
    data: RuleSuretyDataValueModel = new RuleSuretyDataValueModel()
    params: any = null;
    operator: any;
    fieldRuleSurety;
    isAddPage: boolean;
    employmentStatus: any;
    PersonnelStatus: any;

    constructor(
        private ruleSuretyService: RuleSuretyService,
        private ruleSuretyPersonnelStatusService: RuleSurteyPersonnelStatusService,
        private confirmationService: ConfirmationService,
        private messageService: MessageService,
        private fb: FormBuilder,
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private baseInfoItemService: BaseInfoItemService,
        private loanRuleFormService: LoanRuleFormService,

    ) {
        this.showEdit();
    }

    get ruleSurety() {
        return this.loanRuleFormService.ruleSurety as FormGroup
    }

    get ruleSuretyPersonnelStatus() {
        return this.loanRuleFormService.RuleSuretyPersonnelStatus as FormGroup
    }

    ngOnInit(): void {
        this.fetchDropdowns();
        this.fetchData();

    }

    fetchData() {
        if (this.loanRuleFormService.configurationRevision && Number(this.loanRuleFormService.loanRuleId) === Number(this.ruleSuretyId)) return;
        this.ruleSuretyService.getRuleSuretyById(this.ruleSuretyId).subscribe(res => this.ruleSurety.patchValue(res));
        this.ruleSuretyPersonnelStatusService.getRuleSurteyPersonnelStatusId(this.ruleSuretyId).subscribe(res => this.ruleSuretyPersonnelStatus.patchValue(res));
    }

    fetchDropdowns() {
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.employmentStatus).subscribe((res) => this.PersonnelStatus = res)
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.hiringType).subscribe((res) => this.employmentStatus = res)
    }

    showEdit() {
        this.params = this.activatedRoute.snapshot.params;
        this.ruleSuretyId = this.params.id;
        this.operator = this.params.operator;
        if (this.operator === "show") {
            this.ruleSurety.disable();
            this.ruleSuretyPersonnelStatus.disable();
            this.isAddPage = false;
        }
        else if (this.operator === "edit") {
            this.ruleSurety.enable();
            this.ruleSuretyPersonnelStatus.enable();
            this.isAddPage = true
        }
    }

    prevPage() {
        this.router.navigate([`loan-rule-engine/rule-remain-installment-settlment/${this.operator}/${this.ruleSuretyId}`]);
    }

    edit() {
        if (this.loanRuleFormService.saving) return;
        this.loanRuleFormService.updateLoanRule(this.ruleSuretyId).subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', detail: 'قاعده و تمام اجزای آن ذخیره شد.' });
                this.router.navigateByUrl('loan-rule-engine/rule-engine');
            },
            error: error => this.messageService.add({ severity: 'error', detail: error instanceof RuleDraftValidationError ? error.message : error.status === 409
                ? 'قاعده تغییر کرده یا در پرونده استفاده شده است؛ بازخوانی یا نسخه جدید لازم است.'
                : 'ذخیره کامل انجام نشد؛ مقادیر مراحل را بررسی کنید. اطلاعات قبلی حفظ شد.' }),
        });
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

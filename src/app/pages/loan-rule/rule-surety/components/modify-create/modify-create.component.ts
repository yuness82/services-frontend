import { RuleSuretyService } from '@/pages/loan-rule/rule-surety/rule-surety.service';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RuleSuretyDataValueModel } from '../../rule-surety.data-model';
import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
import { RuleDraftValidationError } from '@/pages/loan-rule/prior-loan-selection';
@Component({
    selector: 'aja-rule-surety-modify-create',
    templateUrl: './modify-create.component.html',
})
export class RuleSuretyModifyCreateComponent implements OnInit {
    ruleSuretyId: number = NaN;
    data: RuleSuretyDataValueModel = new RuleSuretyDataValueModel()
    filterParams: any = null;
    fieldRuleSurety;
    isAddPage: boolean = false;
    employmentStatus: any;
    PersonnelStatus: any;

    constructor(
        private ruleSuretyService: RuleSuretyService,
        private confirmationService: ConfirmationService,
        private messageService: MessageService,
        private fb: FormBuilder,
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private baseInfoItemService: BaseInfoItemService,
        private loanRuleFormService: LoanRuleFormService,

    ) {
        this.modifyCreate();
    }

    get ruleSurety() {
        return this.loanRuleFormService.ruleSurety as FormGroup
    }

    get RuleSuretyPersonnelStatus() {
        return this.loanRuleFormService.RuleSuretyPersonnelStatus as FormGroup
    }

    ngOnInit(): void {
        const param = this.activatedRoute.snapshot.params;
        this.ruleSuretyId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
        this.fetchDropdowns();
    }

    fetchDropdowns() {
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.employmentStatus).subscribe((res) => this.PersonnelStatus = res)
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.hiringType).subscribe((res) => this.employmentStatus = res)
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const ruleSuretyId = param.id;
        if (!ruleSuretyId)
            this.isAddPage = true;
    }

    prevPage() {
        this.router.navigate(['loan-rule-engine/rule-remain-installment-settlment/create']);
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

    save() {
        if (this.loanRuleFormService.saving) return;
        this.loanRuleFormService.saveLoanRuleEngine().subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', detail: 'قاعده و تمام اجزای آن ذخیره شد.' });
                this.router.navigateByUrl('loan-rule-engine/rule-engine');
            },
            error: error => this.messageService.add({ severity: 'error', detail: error instanceof RuleDraftValidationError ? error.message : error.status === 409
                ? 'قاعده تغییر کرده یا در پرونده استفاده شده است؛ بازخوانی یا نسخه جدید لازم است.'
                : 'ذخیره کامل انجام نشد؛ مقادیر مراحل را بررسی کنید. اطلاعات قبلی حفظ شد.' }),
        });
    }


}

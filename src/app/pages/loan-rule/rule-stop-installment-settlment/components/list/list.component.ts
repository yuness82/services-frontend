import { RecruitmentStatusEnum } from '@/@enums/RecruitmentStatus.enum';
import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { RuleStopInstallmentSettlmentService } from '../../rule-stop-installment-settlment.service';
import { IFormStructure } from '@/components/dynamic-filter/form.type';
import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RuleStopInstallmentSettlmentDataValueModel, RuleStopInstallmentSettlmentFilter } from '../../rule-stop-installment-settlment.data-model';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
@Component({
    selector: 'aja-list',
    templateUrl: './list.component.html',
})
export class RuleStopInstallmentSettlmentListComponent implements OnInit {
    fm: FormGroup;
    ruleStopInstallmentSettlmentId: number = NaN;
    ruleStopInstallmentSettlment;
    data: RuleStopInstallmentSettlmentDataValueModel = new RuleStopInstallmentSettlmentDataValueModel()
    filterParams: any = null;
    fieldRuleStopInstallmentSettlment;
    installmentId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.installment);
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;


    constructor(
        private ruleStopInstallmentSettlmentService: RuleStopInstallmentSettlmentService,
        private messageService: MessageService,
        private baseInfoItemService: BaseInfoItemService,
        private fb: FormBuilder,
        private activatedRoute: ActivatedRoute,
        private router: Router,
    ) {
        this.CreateFormGroupFields();
        this.GetQueryParams();
        this.modifyCreate();
    }

    ngOnInit(): void {
        const param = this.activatedRoute.snapshot.params;
        this.ruleStopInstallmentSettlmentId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const ruleStopInstallmentSettlmentId = param.id;
        if (!ruleStopInstallmentSettlmentId)
            this.isAddPage = true;
    }


    CreateFormGroupFields() {
        this.fm = this.fb.group({
            lnRuleId: [null, Validators.required],
            installmentId: [null, Validators.required],
            isDeleted: [true, Validators.required],
        });
    }

    GetQueryParams(): void {
        this.activatedRoute.params.subscribe((params: Params) => {
            this.ruleStopInstallmentSettlmentId = params.id;
            if (this.ruleStopInstallmentSettlmentId) {
                this.getRuleStopInstallmentSettlmentById(this.ruleStopInstallmentSettlmentId);
            }
        });
    }


    getRuleStopInstallmentSettlmentById(id: number | string) {
        this.ruleStopInstallmentSettlmentService.getRuleStopInstallmentSettlmentById(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.ruleStopInstallmentSettlmentId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.ruleStopInstallmentSettlmentService.editRuleStopInstallmentSettlment(this.ruleStopInstallmentSettlmentId, this.fm.value).subscribe((res) => {
            this.messageService.add({
                severity: "success",
                detail: " اطلاعات با موفقیت ویرایش گردید",
            }), this.returnToListPage()
        });
        err =>
            this.messageService.add({
                severity: "error",
                detail: "خطا در ویرایش اطلاعات",
            })
    }

    create(): void {
        this.ruleStopInstallmentSettlmentService.newRuleStopInstallmentSettlment(this.fm.value).subscribe((res) => {
            this.messageService.add({
                severity: "success",
                detail: " اطلاعات با موفقیت ثبت گردید",
            }), this.returnToListPage()
        });
        err =>
            this.messageService.add({
                severity: "error",
                detail: "خطا در ثبت اطلاعات",
            })
    }

    createAndAgain(): void {
        this.ruleStopInstallmentSettlmentService.newRuleStopInstallmentSettlment(this.fm.value).subscribe((res) => {
            this.messageService.add({
                severity: "success",
                detail: " اطلاعات با موفقیت ثبت گردید",
            })
        });
        err =>
            this.messageService.add({
                severity: "error",
                detail: "خطا در ثبت اطلاعات",
            })
    }
    storeAndAddAgain() {
        this.createAndAgain();
        this.CreateFormGroupFields();
    }

    returnToListPage(): void {
        this.router.navigateByUrl('loan-rule-engine/rule-stop-installment-settlment');
    }
}

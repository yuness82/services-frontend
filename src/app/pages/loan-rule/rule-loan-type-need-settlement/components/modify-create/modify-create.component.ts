import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { RuleLoanTypeNeedSettlementService } from '@/pages/loan-rule/rule-loan-type-need-settlement/rule-loan-type-need-settlement.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { RuleLoanTypeNeedSettlementDataValueModel } from '../../rule-loan-type-need-settlement.data-model';
@Component({
    selector: 'aja-rule-loan-type-need-settlement-modify-create',
    templateUrl: './modify-create.component.html',
})
export class RuleLoanTypeNeedSettlementModifyCreateComponent implements OnInit {
    fm: FormGroup;
    ruleLoanTypeNeedSettlementId: number = NaN;
    ruleLoanTypeNeedSettlement;
    data: RuleLoanTypeNeedSettlementDataValueModel = new RuleLoanTypeNeedSettlementDataValueModel()
    filterParams: any = null;
    fieldCreateRuleLoanTypeNeedSettlement;
    loanTypeId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.loanType);
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;


    constructor(
        private ruleLoanTypeNeedSettlementService: RuleLoanTypeNeedSettlementService,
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
        this.ruleLoanTypeNeedSettlementId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const ruleLoanTypeNeedSettlementId = param.id;
        if (!ruleLoanTypeNeedSettlementId)
            this.isAddPage = true;
    }


    CreateFormGroupFields() {
        this.fm = this.fb.group({
            lnRuleId: [null, Validators.required],
            loanTypeId: [null, Validators.required],
            isDeleted: [true, Validators.required],
        });
    }

    GetQueryParams(): void {
        this.activatedRoute.params.subscribe((params: Params) => {
            this.ruleLoanTypeNeedSettlementId = params.id;
            if (this.ruleLoanTypeNeedSettlementId) {
                this.getRuleLoanTypeNeedSettlementById(this.ruleLoanTypeNeedSettlementId);
            }
        });
    }


    getRuleLoanTypeNeedSettlementById(id: number | string) {
        this.ruleLoanTypeNeedSettlementService.getRuleLoanTypeNeedSettlementId(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.ruleLoanTypeNeedSettlementId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.ruleLoanTypeNeedSettlementService.editRuleLoanTypeNeedSettlement(this.ruleLoanTypeNeedSettlementId, this.fm.value).subscribe((res) => {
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
        this.ruleLoanTypeNeedSettlementService.newRuleLoanTypeNeedSettlement(this.fm.value).subscribe((res) => {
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
        this.ruleLoanTypeNeedSettlementService.newRuleLoanTypeNeedSettlement(this.fm.value).subscribe((res) => {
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
        this.router.navigateByUrl('loan-rule-engine/rule-loan-type-need-settlement');
    }


}
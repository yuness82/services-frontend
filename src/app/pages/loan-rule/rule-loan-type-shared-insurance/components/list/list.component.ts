import { RecruitmentStatusEnum } from '@/@enums/RecruitmentStatus.enum';
import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { RuleLoanTypeSharedInsuranceService } from '../../rule-loan-type-shared-insurance.service';
import { IFormStructure } from '@/components/dynamic-filter/form.type';
import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RuleLoanTypeSharedInsuranceDataValueModel, RuleLoanTypeSharedInsuranceFilter } from '../../rule-loan-type-shared-insurance.data-model';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
@Component({
    selector: 'aja-list',
    templateUrl: './list.component.html',
})
export class RuleLoanTypeSharedInsuranceListComponent implements OnInit {
    fm: FormGroup;
    ruleLoanTypeSharedInsuranceId: number = NaN;
    ruleLoanTypeSharedInsurance;
    data: RuleLoanTypeSharedInsuranceDataValueModel = new RuleLoanTypeSharedInsuranceDataValueModel()
    filterParams: any = null;

    fieldCreateRuleLoanTypeSharedInsurance;
    loanTypeId$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.loanType);
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;


    constructor(
        private ruleLoanTypeSharedInsuranceService: RuleLoanTypeSharedInsuranceService,///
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
        this.ruleLoanTypeSharedInsuranceId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const ruleLoanTypeSharedInsuranceId = param.id;
        if (!ruleLoanTypeSharedInsuranceId)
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
            this.ruleLoanTypeSharedInsuranceId = params.id;
            if (this.ruleLoanTypeSharedInsuranceId) {
                this.getRuleLoanTypeSharedInsuranceById(this.ruleLoanTypeSharedInsuranceId);
            }
        });
    }


    getRuleLoanTypeSharedInsuranceById(id: number | string) {
        this.ruleLoanTypeSharedInsuranceService.getRuleLoanTypeSharedInsuranceId(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.ruleLoanTypeSharedInsuranceId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.ruleLoanTypeSharedInsuranceService.editRuleLoanTypeSharedInsurance(this.ruleLoanTypeSharedInsuranceId, this.fm.value).subscribe((res) => {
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
        this.ruleLoanTypeSharedInsuranceService.newRuleLoanTypeSharedInsurance(this.fm.value).subscribe((res) => {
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
        this.ruleLoanTypeSharedInsuranceService.newRuleLoanTypeSharedInsurance(this.fm.value).subscribe((res) => {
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
        this.router.navigateByUrl('loan-rule-engine/rule-loan-type-shared-insurance');
    }
}

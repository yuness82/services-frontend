import { ObjectToQueryString } from "@/@helpers/StringToObject.helper";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MessageService } from "primeng/api";
import { Observable, catchError, map, tap, throwError } from "rxjs";
import { environment } from "src/environments/environment";
import { LoanRuleEngineService } from "./loan-rule.service";
import { RuleInstallmentPeriodsService } from "./rule-installment-periods/rule-installment-periods.service";
import { RuleLoanTypeSharedInsuranceService } from "./rule-loan-type-shared-insurance/rule-loan-type-shared-insurance.service";
import { RuleGainRateService } from "./rule-gain-rate/rule-gain-rate.service";
import { RuleFeeRateService } from "./rule-fee-rate/rule-fee-rate.service";
import { RuleStopInstallmentDeductMonthService } from "./rule-stop-installment-deduct-month/rule-stop-installment-deduct-month.service";
import { RuleRemainInstallmentSettlmentService } from "./rule-remain-installment-settlment/rule-remain-installment-settlment.service";
import { RuleStopInstallmentSettlmentService } from "./rule-stop-installment-settlment/rule-stop-installment-settlment.service";
import { RuleLoanTypeNeedSettlementService } from "./rule-loan-type-need-settlement/rule-loan-type-need-settlement.service";
import { RuleLoanTypeNeedDeductRemainService } from "./rule-loan-type-need-deduct-remain/rule-loan-type-need-deduct-remain.service";
import { RuleSuretyService } from "./rule-surety/rule-surety.service";
import { LoanConditionService } from "./loan-condition/loan-condition.service";
import { RuleSurteyPersonnelStatusService } from "./rule-surtey-personnel-status/rule-surtey-personnel-status.service";
import { LoanRuleAuthorizedOrganService } from "./loan-rule-authorized-organ/loan-rule-authorized-organ.service";

@Injectable({
    providedIn: "root",
})
export class LoanRuleFormService {
    step_1: FormGroup;
    step_2: FormGroup;
    step_3: FormGroup;
    step_4: FormGroup;
    step_5: FormGroup;
    step_6: FormGroup;
    step_7: FormGroup;
    step_8: FormGroup;
    Master: FormGroup;
    ruleLoanTypeSharedInsurance: FormGroup;
    ruleGainRate: FormGroup;
    ruleFeeRate: FormGroup;
    ruleStopInstallmentDeductMonth: FormGroup;
    loanRuleAuthorizedOrgan: FormGroup;
    ruleRemainInstallmentSettlment: FormGroup;
    ruleStopInstallmentSettlment: FormGroup;
    ruleLoanTypeNeedSettlement: FormGroup;
    ruleLoanTypeNeedDeductRemain: FormGroup;
    RuleSuretyPersonnelStatus: FormGroup;
    ruleSurety: FormGroup;
    ruleInstallmentPeriodsArray: any[] = [];
    loanConditionArray: any[] = [];
    ruleLoanTypeSharedInsuranceArray: any[] = [];
    ruleGainRateArray: any[] = [];
    ruleFeeRateArray: any[] = [];
    ruleStopInstallmentDeductMonthArray: any[] = [];
    loanRuleAuthorizedOrganArray: any[] = [];
    ruleRemainInstallmentSettlmentArray: any[] = [];
    ruleStopInstallmentSettlmentArray: any[] = [];
    ruleLoanTypeNeedSettlementArray: any[] = [];
    ruleLoanTypeNeedDeductRemainArray: any[] = [];
    RuleSuretyPersonnelStatusArray: any[] = [];
    ruleSuretyArray: any[] = [];
    loanRuleId: number;
    isViewModel = false;
    loanRuleEngineData: any;

    constructor(
        private fb: FormBuilder,
        private loanRuleEngineService: LoanRuleEngineService,
        private ruleInstallmentPeriodsService: RuleInstallmentPeriodsService,
        private loanConditionService: LoanConditionService,
        private ruleLoanTypeSharedInsuranceService: RuleLoanTypeSharedInsuranceService,
        private ruleGainRateService: RuleGainRateService,
        private ruleFeeRateService: RuleFeeRateService,
        private ruleStopInstallmentDeductMonthService: RuleStopInstallmentDeductMonthService,
        private loanRuleAuthorizedOrganService: LoanRuleAuthorizedOrganService,
        private ruleRemainInstallmentSettlmentService: RuleRemainInstallmentSettlmentService,
        private ruleStopInstallmentSettlmentService: RuleStopInstallmentSettlmentService,
        private ruleLoanTypeNeedSettlementService: RuleLoanTypeNeedSettlementService,
        private ruleLoanTypeNeedDeductRemainService: RuleLoanTypeNeedDeductRemainService,
        private ruleSuretyPersonnelStatusService: RuleSurteyPersonnelStatusService,
        private ruleSuretyService: RuleSuretyService,

    ) {
        this.Master = this.createMasterForm();
        this.createFormStep_1();
        this.createFormStep_3();
        this.createFormStep_4();
        this.createFormStep_5();
        this.createFormStep_6();
        this.createFormStep_7();
        this.loanTypeSharedInsuranceStep_4();
        this.ruleGainRateStep_5();
        this.ruleFeeRateStep_6();
        this.loanRuleAuthorizedOrganStep_7();
        this.ruleStopInstallmentDeductMonthStep_7();
        this.ruleRemainInstallmentSettlmentStep_8();
        this.ruleStopInstallmentSettlmentStep_8();
        this.ruleLoanTypeNeedSettlementStep_8();
        this.ruleLoanTypeNeedDeductRemainStep_8();
        this.RuleSuretyPersonnelStatusStep_9();
        this.ruleSuretyStep_9();
    }

    get ruleInstallmentPeriods(): FormArray {
        return this.Master.get('ruleInstallmentPeriods') as FormArray
    }
    get loanCondition(): FormArray {
        return this.Master.get('loanCondition') as FormArray
    }

    private createMasterForm(): FormGroup {
        return this.fb.group({
            ruleInstallmentPeriods: this.fb.array([]),
            loanCondition: this.fb.array([]),
        })
    }

    onViewClick() {
        this.isViewModel = true;
        // this.disableAllForms();
    }

    createFormStep_1() {
        this.step_1 = this.fb.group({
            id: [null],
            loanTypeId: [null, Validators.required],
            startDate: [null, Validators.required],
            endDate: [null],
            payMethodId: [null, Validators.required],
            maxPersonAge: [null],
            maxYearsOfServiceForMale: [null],
            maxYearsOfServiceForFemale: [null],
            lnValFrmId: [null],
            maxLnVal: [null],
            repayDurFrmId: [null],
            monthNo: [null],
            maxRepayDur: [null],
            repayPowerFrmId: [null],
            needMorage: [false],
            morageRate: [null],
            hasPenalty: [false],
            penaltyFrmId: [null],
            hasRestTime: [false],
            restTime: [null],
            isDeleted: [false],
            btn_1: [true],
            btn_2: [true],
            btn_3: [true],
        });
    }

    addPeriod(index: number) {
        this.ruleInstallmentPeriods.push(
            this.fb.group({
                id: [null],
                periodNo: index,
                duration: [null, Validators.required],
                periodGrowthRate: [null, Validators.required],
                instalFrmId: [null, Validators.required],
                firstInstalFrmId: [null, Validators.required],
                mainInstalFrmId: [null, Validators.required],
                mainFirstInstalFrmId: [null, Validators.required],
                insurInstalFrmId: [null],
                insurFirstInstalFrmId: [null],
                gainInstalFrmId: [null],
                gainFirstInstalFrmId: [null],
                feeInstalFrmId: [null],
                feeFirstInstalFrmId: [null],
            })
        );
    }

    removePeriod(index: number) {
        this.ruleInstallmentPeriods.removeAt(index);
    }

    addCondition() {
        this.loanCondition.push(
            this.fb.group({
                attributeDefinitionId: [null, Validators.required],
                operatorId: [null, Validators.required],
                value: [null, Validators.required],
                conditionGroup: [null, Validators.required],
            })
        );

    }

    removeCondition(index: number) {
        this.loanCondition.removeAt(index);
    }

    createFormStep_3() {
        this.step_3 = this.fb.group({
            minYearOfService: [null, Validators.required],
            minIntervalOfPayments: [null, Validators.required],
            maxPaymentTimes: [null, Validators.required],
            minRepaidPercent: [null],
            minRepaidInstalCount: [null, Validators.required],
            isLnValChangeRequired: [false, Validators.required],
        });
    }

    createFormStep_4() {
        this.step_4 = this.fb.group({
            hasInsur: [null],
            insurFixVal: [null],
            insurFrmId: [null],
            insuranceRepayMethod: [true],
            btn_1: [true],
        });
    }

    loanTypeSharedInsuranceStep_4() {
        this.ruleLoanTypeSharedInsurance = this.fb.group({
            loanTypeId: [null],
        })
    }


    ruleGainRateStep_5() {
        this.ruleGainRate = this.fb.group({
            lnRuleId: [null],
            rate: [null, Validators.required],
            fromLoanVal: [null, Validators.required],
            toLoanVal: [null, Validators.required],
            isDeleted: [false],
        });
    }

    createFormStep_5() {
        this.step_5 = this.fb.group({
            hasGain: [null],
            gainFrmId: [null],
            gainRepayMethodId: [null],
            firstGainRepayTimeId: [null],
            yearlyGainMonthId: [null],
            yearlyGainHasInstalNo: [null],
            btn_1: [true],
        })
    }

    createFormStep_6() {
        this.ruleFeeRate = this.fb.group({
            lnRuleId: [null],
            rate: [null, Validators.required],
            fromLoanVal: [null, Validators.required],
            toLoanVal: [null, Validators.required],
            isDeleted: [false],
        });
    }

    ruleFeeRateStep_6() {
        this.step_6 = this.fb.group({
            hasFee: [null],
            feeFrmId: [null],
            feeRepayMethodId: [null],
            yearlyFeeMonthId: [null],
            firstFeeRepayTimeId: [null],
            yearlyFeeHasInstalNo: [null],
            btn_1: [true],
        })
    }

    createFormStep_7() {
        this.step_7 = this.fb.group({
            isGoodLn: [false],
            goodLnMinMembershipFee: [null],
            goodLnMinFunds: [null],
        });
    }

    ruleStopInstallmentDeductMonthStep_7() {
        this.ruleStopInstallmentDeductMonth = this.fb.group({
            monthId: [null]
        })
    }

    loanRuleAuthorizedOrganStep_7() {
        this.loanRuleAuthorizedOrgan = this.fb.group({
            organId: [[null]]
        })
    }

    ruleRemainInstallmentSettlmentStep_8() {
        this.ruleRemainInstallmentSettlment = this.fb.group({
            installmentId: [null, Validators.required]
        })
    }

    ruleStopInstallmentSettlmentStep_8() {
        this.ruleStopInstallmentSettlment = this.fb.group({
            installmentId: [null, Validators.required]
        })
    }

    ruleLoanTypeNeedSettlementStep_8() {
        this.ruleLoanTypeNeedSettlement = this.fb.group({
            loanTypeId: [null, Validators.required]
        })
    }

    ruleLoanTypeNeedDeductRemainStep_8() {
        this.ruleLoanTypeNeedDeductRemain = this.fb.group({
            loanTypeId: [null, Validators.required]
        })
    }

    RuleSuretyPersonnelStatusStep_9() {
        this.RuleSuretyPersonnelStatus = this.fb.group({
            lnRuleId: [null],
            personnelStatusId: [null],
            employmentStatusId: [null],
            isDeleted: [false],
        })
    }

    ruleSuretyStep_9() {
        this.ruleSurety = this.fb.group({
            lnRuleId: [null],
            fromAge: [null],
            toAge: [null],
            fromYearsOfService: [null],
            toYearsOfService: [null],
            suretyCount: [null, Validators.required],
            isDeleted: [false],
        })
    }

    disableAllForms() {
        this.step_1.disable();
        this.step_3.disable();
        this.step_4.disable();
        this.step_5.disable();
        this.step_6.disable();
        this.step_7.disable();
        this.Master.disable();
        this.ruleInstallmentPeriods.untouched;
        this.loanCondition.disable();
        this.ruleLoanTypeSharedInsurance.disable();
        this.ruleGainRate.disable();
        this.ruleFeeRate.disable();
        this.ruleStopInstallmentDeductMonth.disable();
        this.loanRuleAuthorizedOrgan.disable();
        this.ruleRemainInstallmentSettlment.disable();
        this.ruleStopInstallmentSettlment.disable();
        this.ruleLoanTypeNeedSettlement.disable();
        this.ruleLoanTypeNeedDeductRemain.disable();
        this.RuleSuretyPersonnelStatus.disable();
        this.ruleSurety.disable;
    }

    resetAllForms() {
        this.step_1.reset();
        this.step_3.reset();
        this.step_4.reset();
        this.step_5.reset();
        this.step_6.reset();
        this.step_7.reset();
        this.Master.reset();
        // this.ruleLoanTypeSharedInsurance.reset();
        this.ruleGainRate.reset();
        this.ruleFeeRate.reset();
        this.ruleStopInstallmentDeductMonth.reset();
        this.loanRuleAuthorizedOrgan.reset();
        this.ruleRemainInstallmentSettlment.reset();
        this.ruleStopInstallmentSettlment.reset();
        this.ruleLoanTypeNeedSettlement.reset();
        this.ruleLoanTypeNeedDeductRemain.reset();
        this.RuleSuretyPersonnelStatus.reset();
        this.ruleSurety.reset();
    }

    saveLoanRuleEngine(): any {
        this.loanRuleEngineData = {
            ...this.step_1.getRawValue(),
            ...this.step_3.getRawValue(),
            ...this.step_4.getRawValue(),
            ...this.step_5.getRawValue(),
            ...this.step_6.getRawValue(),
            ...this.step_7.getRawValue(),
        }


        return this.loanRuleEngineService.newLoanRuleEngine(this.loanRuleEngineData).subscribe((res) => {
            this.loanRuleId = res.id;
            this.patchLnRuleId(res.id);
            this.saveOtherForm();
        })

    }

    patchLnRuleId(id: number) {
        this.ruleGainRate.patchValue({ lnRuleId: id }),
            this.ruleFeeRate.patchValue({ lnRuleId: id }),
            this.ruleSurety.patchValue({ lnRuleId: id }),
            this.RuleSuretyPersonnelStatus.patchValue({ lnRuleId: id })
    }

    saveOtherForm() {
        const step2 = this.ruleInstallmentPeriods.value;
        this.ruleInstallmentPeriodsArray = step2.map((item: any) => ({
            lnRuleId: this.loanRuleId,
            periodNo: item.periodNo,
            duration: item.duration,
            periodGrowthRate: item.periodGrowthRate,
            instalFrmId: item.instalFrmId,
            firstInstalFrmId: item.firstInstalFrmId,
            mainInstalFrmId: item.mainInstalFrmId,
            mainFirstInstalFrmId: item.mainFirstInstalFrmId,
            insurInstalFrmId: item.insurInstalFrmId,
            insurFirstInstalFrmId: item.insurFirstInstalFrmId,
            gainInstalFrmId: item.gainInstalFrmId,
            gainFirstInstalFrmId: item.gainFirstInstalFrmId,
            feeInstalFrmId: item.feeInstalFrmId,
            feeFirstInstalFrmId: item.feeFirstInstalFrmId,
            isDeleted: false,
        }))

        const step3 = this.loanCondition.value;
        this.loanConditionArray = step3.map((itme: any) => ({
            lnRuleId: this.loanRuleId,
            attributeDefinitionId: itme.attributeDefinitionId,
            operatorId: itme.operatorId,
            value: itme.value,
            conditionGroup: itme.conditionGroup,
            isDeleted: false,
        }))

        const step4 = this.ruleLoanTypeSharedInsurance.value.loanTypeId;
        this.ruleLoanTypeSharedInsuranceArray = step4.map((item: any) => ({
            lnRuleId: this.loanRuleId,
            loanTypeId: item,
            isDeleted: false,
        }))

        const step7_a = this.ruleStopInstallmentDeductMonth.value.monthId;
        this.ruleStopInstallmentDeductMonthArray = step7_a.map((item: any) => ({
            lnRuleId: this.loanRuleId,
            monthId: item,
            isDeleted: false,
        }))

        const step7_b = this.loanRuleAuthorizedOrgan.value.organId;
        this.loanRuleAuthorizedOrganArray = step7_b.map((item: any) => ({
            lnRuleId: this.loanRuleId,
            organId: item,
            isDeleted: false,
        }))

        const step8_a = this.ruleRemainInstallmentSettlment.value.installmentId;
        this.ruleRemainInstallmentSettlmentArray = step8_a.map((itme: any) => ({
            lnRuleId: this.loanRuleId,
            installmentId: itme,
            isDeleted: false,
        }))

        const step8_b = this.ruleStopInstallmentSettlment.value.installmentId;
        this.ruleStopInstallmentSettlmentArray = step8_b.map((itme: any) => ({
            lnRuleId: this.loanRuleId,
            installmentId: itme,
            isDeleted: false,
        }))

        const step8_c = this.ruleLoanTypeNeedDeductRemain.value.loanTypeId;
        this.ruleLoanTypeNeedDeductRemainArray = step8_c.map((itme: any) => ({
            lnRuleId: this.loanRuleId,
            loanTypeId: itme,
            isDeleted: false,
        }))

        const step8_d = this.ruleLoanTypeNeedSettlement.value.loanTypeId;
        this.ruleLoanTypeNeedSettlementArray = step8_d.map((item: any) => ({
            lnRuleId: this.loanRuleId,
            loanTypeId: item,
            isDeleted: false,
        }))


        this.ruleInstallmentPeriodsNew();
        this.loanConditionNew();
        this.ruleLoanTypeSharedInsuranceNew();
        if (this.step_5.value.hasGain == true)
            this.ruleGainRateNew();
        if (this.step_6.value.hasFee == true)
            this.ruleFeeRateNew();
        // this.loanRuleAuthorizedOrganNew();
        this.ruleStopInstallmentDeductMonthNew();
        this.ruleRemainInstallmentSettlmentNew();
        this.ruleStopInstallmentSettlmentNew();
        this.ruleLoanTypeNeedDeductRemainNew();
        this.ruleLoanTypeNeedSettlementNew();
        this.ruleSuretyNew();
        this.ruleSuretyPersonnelStatusNew();
    }

    editOtherForm() {
        const step2 = this.ruleInstallmentPeriods.value;
        this.ruleInstallmentPeriodsArray = step2.map((item: any) => ({
            lnRuleId: this.loanRuleId,
            id: item.id,
            periodNo: item.periodNo,
            duration: item.duration,
            periodGrowthRate: item.periodGrowthRate,
            instalFrmId: item.instalFrmId,
            firstInstalFrmId: item.firstInstalFrmId,
            mainInstalFrmId: item.mainInstalFrmId,
            mainFirstInstalFrmId: item.mainFirstInstalFrmId,
            insurInstalFrmId: item.insurInstalFrmId,
            insurFirstInstalFrmId: item.insurFirstInstalFrmId,
            gainInstalFrmId: item.gainInstalFrmId,
            gainFirstInstalFrmId: item.gainFirstInstalFrmId,
            feeInstalFrmId: item.feeInstalFrmId,
            feeFirstInstalFrmId: item.feeFirstInstalFrmId,
            isDeleted: false,
        }))
    }

    updateLoanRule(id: number): any {
        this.loanRuleEngineData = {
            ...this.step_1.getRawValue(),
            ...this.step_3.getRawValue(),
            ...this.step_4.getRawValue(),
            ...this.step_5.getRawValue(),
            ...this.step_6.getRawValue(),
            ...this.step_7.getRawValue(),
        }
        return this.loanRuleEngineService.editLoanRuleEngine(id, this.loanRuleEngineData).subscribe((res) => {
            this.loanRuleId = id;
            this.editOtherForm();
                console.log("data:", this.ruleInstallmentPeriodsArray);

                this.ruleInstallmentPeriodsUpdate(id);
                // this.loanConditionUpdate(id);
                // this.ruleLoanTypeSharedInsuranceUpdate(id);
                // if (res.hasGain == true)
                //     this.ruleGainRateUpdate(id);
                // if (res.hasFee == true)
                //     this.ruleFeeRateUpdate(id);
                // // this.loanRuleAuthorizedOrganUpdate(id);
                // this.ruleStopInstallmentDeductMonthUpdate(id);
                // this.ruleRemainInstallmentSettlmentUpdate(id);
                // this.ruleStopInstallmentSettlmentUpdate(id);
                // this.ruleLoanTypeNeedDeductRemainUpdate(id);
                // this.ruleLoanTypeNeedSettlementUpdate(id);
                // this.ruleSuretyUpdate(id);
                // this.ruleSuretyPersonnelStatusUpdate(id);
            })
    }

    deleteLoanRule(id: number): any {
        return this.loanRuleEngineService.deleteLoanRuleEngine(id).subscribe((res) => {
            this.ruleInstallmentPeriodsDelete(id);
            this.loanConditionDelete(id);
            this.ruleLoanTypeSharedInsuranceDelete(id);
            if (res.hasGain == true)
                this.ruleGainRateDelete(id);
            if (res.hasFee == true)
                this.ruleFeeRateDelete(id);
            // this.loanRuleAuthorizedOrganDelete(id);
            this.ruleStopInstallmentDeductMonthDelete(id);
            this.ruleRemainInstallmentSettlmentDelete(id);
            this.ruleStopInstallmentSettlmentDelete(id);
            this.ruleLoanTypeNeedDeductRemainDelete(id);
            this.ruleLoanTypeNeedSettlementDelete(id);
            this.ruleSuretyDelete(id);
            this.ruleSuretyPersonnelStatusDelete(id);
        })
    }

    ruleSuretyNew() {
        return this.ruleSuretyService.newRuleSurety(this.ruleSurety.value).subscribe(res => {

        });

    }
    ruleLoanTypeNeedSettlementNew() {
        return this.ruleLoanTypeNeedSettlementService.newRuleLoanTypeNeedSettlement(this.ruleLoanTypeNeedSettlementArray).subscribe(res => {

        });

    }
    ruleLoanTypeNeedDeductRemainNew() {
        return this.ruleLoanTypeNeedDeductRemainService.newRuleLoanTypeNeedDeductRemain(this.ruleLoanTypeNeedDeductRemainArray).subscribe(res => {

        });

    }
    ruleStopInstallmentSettlmentNew() {
        return this.ruleStopInstallmentSettlmentService.newRuleStopInstallmentSettlment(this.ruleStopInstallmentSettlmentArray).subscribe(res => {

        });

    }
    ruleRemainInstallmentSettlmentNew() {
        return this.ruleRemainInstallmentSettlmentService.newRuleRemainInstallmentSettlment(this.ruleRemainInstallmentSettlmentArray).subscribe(res => {

        });

    }
    ruleStopInstallmentDeductMonthNew() {
        return this.ruleStopInstallmentDeductMonthService.newRuleStopInstallmentDeductMonth(this.ruleStopInstallmentDeductMonthArray).subscribe(res => {

        });

    }
    ruleFeeRateNew() {
        return this.ruleFeeRateService.newRuleFeeRate(this.ruleFeeRate.value).subscribe(res => {

        });

    }
    ruleGainRateNew() {
        return this.ruleGainRateService.newRuleGainRate(this.ruleGainRate.value).subscribe(res => {
        });

    }
    ruleLoanTypeSharedInsuranceNew() {
        return this.ruleLoanTypeSharedInsuranceService.newRuleLoanTypeSharedInsurance(this.ruleLoanTypeSharedInsuranceArray)
            .subscribe(res => {
            });

    }
    loanConditionNew() {
        return this.loanConditionService.newLoanCondition(this.loanConditionArray)
            .subscribe(res => {
            });

    }
    ruleInstallmentPeriodsNew() {
        return this.ruleInstallmentPeriodsService.newRuleInstallmentPeriods(this.ruleInstallmentPeriodsArray)
            .subscribe(res => {
            });

    }

    ruleSuretyPersonnelStatusNew() {
        this.ruleSuretyPersonnelStatusService.newRuleSurteyPersonnelStatus(this.RuleSuretyPersonnelStatus.value)
            .subscribe(res => {

            })
    }

    loanRuleAuthorizedOrganNew() {
        this.loanRuleAuthorizedOrganService.newLoanRuleAuthorizedOrgan(this.loanRuleAuthorizedOrganArray).subscribe(
            res => {
            })
    }

    ruleSuretyUpdate(id: number) {
        return this.ruleSuretyService.editRuleSurety(id, this.ruleSurety.value).subscribe(res => {

        });

    }
    ruleLoanTypeNeedSettlementUpdate(id: number) {
        return this.ruleLoanTypeNeedSettlementService.editRuleLoanTypeNeedSettlement(id, this.ruleLoanTypeNeedSettlementArray).subscribe(res => {

        });

    }
    ruleLoanTypeNeedDeductRemainUpdate(id: number) {
        return this.ruleLoanTypeNeedDeductRemainService.editRuleLoanTypeNeedDeductRemain(id, this.ruleLoanTypeNeedDeductRemainArray).subscribe(res => {

        });

    }
    ruleStopInstallmentSettlmentUpdate(id: number) {
        return this.ruleStopInstallmentSettlmentService.editRuleStopInstallmentSettlment(id, this.ruleStopInstallmentSettlmentArray).subscribe(res => {

        });

    }
    ruleRemainInstallmentSettlmentUpdate(id: number) {
        return this.ruleRemainInstallmentSettlmentService.editRuleRemainInstallmentSettlment(id, this.ruleRemainInstallmentSettlmentArray).subscribe(res => {

        });

    }
    ruleStopInstallmentDeductMonthUpdate(id: number) {
        return this.ruleStopInstallmentDeductMonthService.editRuleStopInstallmentDeductMonth(id, this.ruleStopInstallmentDeductMonthArray).subscribe(res => {

        });

    }
    ruleFeeRateUpdate(id: number) {
        return this.ruleFeeRateService.editRuleFeeRate(id, this.ruleFeeRate.value).subscribe(res => {

        });

    }
    ruleGainRateUpdate(id: number) {
        return this.ruleGainRateService.editRuleGainRate(id, this.ruleGainRate.value).subscribe(res => {
        });

    }
    ruleLoanTypeSharedInsuranceUpdate(id: number) {
        return this.ruleLoanTypeSharedInsuranceService.editRuleLoanTypeSharedInsurance(id, this.ruleLoanTypeSharedInsuranceArray)
            .subscribe(res => {
            });

    }
    loanConditionUpdate(id: number) {
        return this.loanConditionService.editLoanCondition(id, this.loanConditionArray)
            .subscribe(res => {
            });

    }
    ruleInstallmentPeriodsUpdate(id: number) {
        return this.ruleInstallmentPeriodsService.editRuleInstallmentPeriods(id, this.ruleInstallmentPeriodsArray)
            .subscribe(res => {
            });

    }

    ruleSuretyPersonnelStatusUpdate(id: number) {
        this.ruleSuretyPersonnelStatusService.editRuleSurteyPersonnelStatus(id, this.RuleSuretyPersonnelStatus.value)
            .subscribe(res => {

            })
    }

    loanRuleAuthorizedOrganUpdate(id: number) {
        this.loanRuleAuthorizedOrganService.editLoanRuleAuthorizedOrgan(id, this.loanRuleAuthorizedOrganArray).subscribe(
            res => {
            })
    }

    ruleSuretyDelete(id: number) {
        return this.ruleSuretyService.deleteRuleSurety(id).subscribe(res => {

        });

    }

    ruleLoanTypeNeedSettlementDelete(id: number) {
        return this.ruleLoanTypeNeedSettlementService.deleteRuleLoanTypeNeedSettlement(id).subscribe(res => {

        });

    }
    ruleLoanTypeNeedDeductRemainDelete(id: number) {
        return this.ruleLoanTypeNeedDeductRemainService.deleteRuleLoanTypeNeedDeductRemain(id).subscribe(res => {

        });

    }
    ruleStopInstallmentSettlmentDelete(id: number) {
        return this.ruleStopInstallmentSettlmentService.deleteRuleStopInstallmentSettlment(id).subscribe(res => {

        });

    }
    ruleRemainInstallmentSettlmentDelete(id: number) {
        return this.ruleRemainInstallmentSettlmentService.deleteRuleRemainInstallmentSettlment(id).subscribe(res => {

        });

    }
    ruleStopInstallmentDeductMonthDelete(id: number) {
        return this.ruleStopInstallmentDeductMonthService.deleteRuleStopInstallmentDeductMonth(id).subscribe(res => {

        });

    }
    ruleFeeRateDelete(id: number) {
        return this.ruleFeeRateService.deleteRuleFeeRate(id).subscribe(res => {

        });

    }
    ruleGainRateDelete(id: number) {
        return this.ruleGainRateService.deleteRuleGainRate(id).subscribe(res => {
        });

    }
    ruleLoanTypeSharedInsuranceDelete(id: number) {
        return this.ruleLoanTypeSharedInsuranceService.deleteRuleLoanTypeSharedInsurance(id)
            .subscribe(res => {
            });

    }
    loanConditionDelete(id: number) {
        return this.loanConditionService.deleteLoanCondition(id)
            .subscribe(res => {
            });

    }
    ruleInstallmentPeriodsDelete(id: number) {
        return this.ruleInstallmentPeriodsService.deleteRuleInstallmentPeriods(id)
            .subscribe(res => {
            });

    }

    ruleSuretyPersonnelStatusDelete(id: number) {
        this.ruleSuretyPersonnelStatusService.deleteRuleSurteyPersonnelStatus(id)
            .subscribe(res => {

            })
    }

    loanRuleAuthorizedOrganDelete(id: number) {
        this.loanRuleAuthorizedOrganService.deleteLoanRuleAuthorizedOrgan(id).subscribe(
            res => {
            })
    }

}
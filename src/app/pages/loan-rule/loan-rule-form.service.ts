import { ObjectToQueryString } from "@/@helpers/StringToObject.helper";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MessageService } from "primeng/api";
import { Observable, catchError, map, tap, throwError, defer, finalize, of } from "rxjs";
import { environment } from "src/environments/environment";
import { LoanRuleEngineService } from "./loan-rule.service";
import { validatePriorLoanSelection } from './prior-loan-selection';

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
    saving = false;
    configurationRevision: string | null = null;
    private extraConfigurationRows: Record<string, any[]> = {};
    loanRuleEngineData: any;

    constructor(
        private fb: FormBuilder,
        private loanRuleEngineService: LoanRuleEngineService,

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
                conditionGroupId: [null],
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
            hasInsur: [false],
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
            hasGain: [false],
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
            hasFee: [false],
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
        this.ruleSurety.disable();
    }

    resetAllForms() {
        this.configurationRevision = null; this.extraConfigurationRows = {}; this.loanRuleId = null; this.isViewModel = false;
        this.Master = this.createMasterForm();
        this.createFormStep_1(); this.createFormStep_3(); this.createFormStep_4(); this.createFormStep_5();
        this.createFormStep_6(); this.createFormStep_7(); this.loanTypeSharedInsuranceStep_4();
        this.ruleGainRateStep_5(); this.ruleFeeRateStep_6(); this.loanRuleAuthorizedOrganStep_7();
        this.ruleStopInstallmentDeductMonthStep_7(); this.ruleRemainInstallmentSettlmentStep_8();
        this.ruleStopInstallmentSettlmentStep_8(); this.ruleLoanTypeNeedSettlementStep_8();
        this.ruleLoanTypeNeedDeductRemainStep_8(); this.RuleSuretyPersonnelStatusStep_9(); this.ruleSuretyStep_9();
    }

    loadConfiguration(id: number): Observable<any> {
        if (this.configurationRevision && this.loanRuleId === id) return of({ ...this.step_1.getRawValue(), ...this.step_3.getRawValue(), ...this.step_4.getRawValue(), ...this.step_5.getRawValue(), ...this.step_6.getRawValue(), ...this.step_7.getRawValue() });
        this.configurationRevision = null;
        return this.loanRuleEngineService.getConfiguration(id).pipe(tap(result => {
            this.configurationRevision = result.revision;
            this.loanRuleId = id;
            for (const form of [this.step_1, this.step_3, this.step_4, this.step_5, this.step_6, this.step_7]) form.patchValue(result.rule);
            const sections = result.sections;
            this.ruleInstallmentPeriods.clear();
            for (const row of sections.periods) { this.addPeriod(row.periodNo); this.ruleInstallmentPeriods.at(this.ruleInstallmentPeriods.length - 1).patchValue(row); }
            this.loanCondition.clear();
            for (const row of sections.conditions) { this.addCondition(); this.loanCondition.at(this.loanCondition.length - 1).patchValue(row); }
            for (const [name, form, key] of [
                ['sharedInsurance', this.ruleLoanTypeSharedInsurance, 'loanTypeId'], ['stopMonths', this.ruleStopInstallmentDeductMonth, 'monthId'],
                ['authorizedOrgans', this.loanRuleAuthorizedOrgan, 'organId'], ['settlementParts', this.ruleRemainInstallmentSettlment, 'installmentId'],
                ['stoppedSettlementParts', this.ruleStopInstallmentSettlment, 'installmentId'], ['deductLoanTypes', this.ruleLoanTypeNeedDeductRemain, 'loanTypeId'],
                ['settleLoanTypes', this.ruleLoanTypeNeedSettlement, 'loanTypeId'],
            ] as [string, FormGroup, string][]) form.patchValue({ [key]: sections[name].map(row => row[key]) });
            for (const [name, form] of [['gainRates', this.ruleGainRate], ['feeRates', this.ruleFeeRate], ['sureties', this.ruleSurety], ['suretyStatuses', this.RuleSuretyPersonnelStatus]] as [string, FormGroup][]) {
                form.reset(); if (sections[name][0]) form.patchValue(sections[name][0]);
                this.extraConfigurationRows[name] = sections[name].slice(1);
            }
        }), map(result => result.rule));
    }

    private configurationBody() {
        const rule = { ...this.step_1.getRawValue(), ...this.step_3.getRawValue(), ...this.step_4.getRawValue(),
            ...this.step_5.getRawValue(), ...this.step_6.getRawValue(), ...this.step_7.getRawValue() };
        const selected = (form: FormGroup, key: string) => (form.getRawValue()[key] || []).filter(value => value != null)
            .map(value => ({ [key]: value, isDeleted: false }));
        const singleton = (form: FormGroup, name: string) => {
            const row = form.getRawValue();
            return Object.entries(row).some(([key, value]) => !['lnRuleId', 'isDeleted', 'id'].includes(key) && value != null)
                ? [{ ...row, isDeleted: false }, ...(this.extraConfigurationRows[name] || [])] : (this.extraConfigurationRows[name] || []);
        };
        return { rule, expectedRevision: this.configurationRevision, sections: {
            periods: this.ruleInstallmentPeriods.getRawValue().map((row, i) => ({ ...row, periodNo: i + 1, isDeleted: false })),
            conditions: this.loanCondition.getRawValue().map(row => ({ ...row, value: String(row.value ?? '') })),
            sharedInsurance: selected(this.ruleLoanTypeSharedInsurance, 'loanTypeId'),
            gainRates: rule.hasGain ? singleton(this.ruleGainRate, 'gainRates') : [], feeRates: rule.hasFee ? singleton(this.ruleFeeRate, 'feeRates') : [],
            stopMonths: selected(this.ruleStopInstallmentDeductMonth, 'monthId'), authorizedOrgans: selected(this.loanRuleAuthorizedOrgan, 'organId'),
            settlementParts: selected(this.ruleRemainInstallmentSettlment, 'installmentId'),
            stoppedSettlementParts: selected(this.ruleStopInstallmentSettlment, 'installmentId'),
            deductLoanTypes: selected(this.ruleLoanTypeNeedDeductRemain, 'loanTypeId'), settleLoanTypes: selected(this.ruleLoanTypeNeedSettlement, 'loanTypeId'),
            sureties: singleton(this.ruleSurety, 'sureties'), suretyStatuses: singleton(this.RuleSuretyPersonnelStatus, 'suretyStatuses'),
        }};
    }

    private persistConfiguration(id: number | null): Observable<any> {
        return defer(() => {
            if (this.saving) return throwError(() => new Error('ذخیره در حال انجام است.'));
            if (id && (this.loanRuleId !== Number(id) || !this.configurationRevision)) return throwError(() => new Error('قاعده را از مرحله اول بازخوانی کنید.'));
            const body = this.configurationBody();
            validatePriorLoanSelection(body.sections.settleLoanTypes, body.sections.deductLoanTypes);
            this.saving = true;
            return this.loanRuleEngineService.saveConfiguration(id, body).pipe(
                tap(result => { this.loanRuleId = result.rule.id; this.configurationRevision = result.revision; }),
                finalize(() => this.saving = false));
        });
    }
    saveLoanRuleEngine(): Observable<any> { return this.persistConfiguration(null); }

    updateLoanRule(id: number): Observable<any> { return this.persistConfiguration(Number(id)); }
    deleteLoanRule(id: number): Observable<any> { return this.loanRuleEngineService.deleteLoanRuleEngine(id); }
}

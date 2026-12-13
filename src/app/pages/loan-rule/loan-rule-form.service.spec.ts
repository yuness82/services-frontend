import { FormBuilder } from '@angular/forms';
import { of, Subject, throwError } from 'rxjs';
import { LoanRuleFormService } from './loan-rule-form.service';

describe('Whole rule wizard persistence', () => {
    const names = ['periods', 'conditions', 'sharedInsurance', 'gainRates', 'feeRates', 'stopMonths', 'authorizedOrgans', 'settlementParts', 'stoppedSettlementParts', 'deductLoanTypes', 'settleLoanTypes', 'sureties', 'suretyStatuses'];
    let service: LoanRuleFormService, api: any;
    const fixture = () => ({ rule: { id: 7, maxRepayDur: 12, hasGain: true }, revision: 'revision-1', sections: {
        ...Object.fromEntries(names.map(name => [name, []])),
        gainRates: [{ rate: 10, fromLoanVal: 1, toLoanVal: 100 }, { rate: 12, fromLoanVal: 101, toLoanVal: 200 }],
        authorizedOrgans: [{ organId: 3 }],
    } });
    beforeEach(() => {
        api = { getConfiguration: jasmine.createSpy().and.returnValue(of(fixture())), saveConfiguration: jasmine.createSpy().and.returnValue(of(fixture())) };
        service = new LoanRuleFormService(new FormBuilder(), api);
    });
    it('sends all sections once, including rows not editable by the old single-row controls', () => {
        service.loadConfiguration(7).subscribe(); service.ruleGainRate.patchValue({ rate: 11 });
        service.updateLoanRule(7).subscribe();
        expect(api.saveConfiguration).toHaveBeenCalledTimes(1);
        const [id, body] = api.saveConfiguration.calls.mostRecent().args;
        expect(id).toBe(7); expect(body.expectedRevision).toBe('revision-1');
        expect(Object.keys(body.sections).sort()).toEqual(names.sort());
        expect(body.sections.gainRates.map(row => row.rate)).toEqual([11, 12]);
        expect(body.sections.authorizedOrgans[0].organId).toBe(3);
    });
    it('preserves unsaved edits when returning to the first step', () => {
        service.loadConfiguration(7).subscribe(); service.step_1.patchValue({ maxRepayDur: 24 });
        service.loadConfiguration(7).subscribe(result => expect(result.maxRepayDur).toBe(24));
        expect(api.getConfiguration).toHaveBeenCalledTimes(1);
    });
    it('retains the form and unlocks after failed aggregate persistence', () => {
        service.loadConfiguration(7).subscribe(); api.saveConfiguration.and.returnValue(throwError(() => new Error('failed')));
        service.step_1.patchValue({ maxRepayDur: 24 }); service.updateLoanRule(7).subscribe({ error: () => {} });
        expect(service.saving).toBeFalse(); expect(service.step_1.value.maxRepayDur).toBe(24);
    });
    it('prevents a second request while a save is in flight', () => {
        service.loadConfiguration(7).subscribe(); const response = new Subject<any>(); api.saveConfiguration.and.returnValue(response);
        service.updateLoanRule(7).subscribe(); service.updateLoanRule(7).subscribe({ error: () => {} });
        expect(api.saveConfiguration).toHaveBeenCalledTimes(1); response.next(fixture()); response.complete(); expect(service.saving).toBeFalse();
    });
    it('resets to usable defaults and clears dynamic rows for a new rule', () => {
        service.addCondition(); service.addPeriod(1); service.resetAllForms();
        expect(service.loanCondition.length).toBe(0); expect(service.ruleInstallmentPeriods.length).toBe(0);
        expect(service.step_4.value.hasInsur).toBeFalse(); expect(service.configurationRevision).toBeNull();
    });
    it('blocks overlapping prior-loan sets before saving and retains all edits', () => {
        service.loadConfiguration(7).subscribe();
        service.ruleLoanTypeNeedSettlement.patchValue({ loanTypeId: [17, 23] });
        service.ruleLoanTypeNeedDeductRemain.patchValue({ loanTypeId: [23, 31] });
        let message = '';
        service.updateLoanRule(7).subscribe({ error: error => message = error.message });
        expect(message).toContain('هم‌زمان'); expect(api.saveConfiguration).not.toHaveBeenCalled();
        expect(service.saving).toBeFalse(); expect(service.ruleLoanTypeNeedSettlement.value.loanTypeId).toEqual([17, 23]);
    });
    it('allows corrected disjoint sets using the unchanged aggregate contract', () => {
        service.loadConfiguration(7).subscribe();
        service.ruleLoanTypeNeedSettlement.patchValue({ loanTypeId: [17] });
        service.ruleLoanTypeNeedDeductRemain.patchValue({ loanTypeId: [23] });
        service.updateLoanRule(7).subscribe();
        expect(api.saveConfiguration.calls.mostRecent().args[1].sections.settleLoanTypes).toEqual([{ loanTypeId: 17, isDeleted: false }]);
        expect(api.saveConfiguration.calls.mostRecent().args[1].sections.deductLoanTypes).toEqual([{ loanTypeId: 23, isDeleted: false }]);
    });
});

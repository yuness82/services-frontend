import { RuleDraftValidationError, validatePriorLoanSelection } from './prior-loan-selection';

describe('R6.3.37 prior-loan selections', () => {
  it('rejects the same loan type in both lists', () => {
    expect(() => validatePriorLoanSelection([{ loanTypeId: 7 }], [{ loanTypeId: 7 }])).toThrowError(RuleDraftValidationError);
  });
  it('does not invent group/activity restrictions or confuse distinct IDs', () => {
    expect(() => validatePriorLoanSelection([{ loanTypeId: 7 }], [{ loanTypeId: 8 }])).not.toThrow();
    expect(() => validatePriorLoanSelection([], [])).not.toThrow();
  });
  it('does not mutate either list', () => {
    const settlement = Object.freeze([Object.freeze({ loanTypeId: 7 })]);
    const deduction = Object.freeze([Object.freeze({ loanTypeId: 8 })]);
    expect(() => validatePriorLoanSelection(settlement, deduction)).not.toThrow();
  });
});

/** R6.3.37 only. No group/activity restrictions, financial calculation or permissions. */
export class RuleDraftValidationError extends Error {}

export function validatePriorLoanSelection(settlement: readonly { loanTypeId: number }[],
  deduction: readonly { loanTypeId: number }[]): void {
  const settleIds = new Set(settlement.map(row => row.loanTypeId));
  if (deduction.some(row => settleIds.has(row.loanTypeId))) {
    throw new RuleDraftValidationError('یک نوع وام نباید هم‌زمان در فهرست تسویه و کسر مانده قرار گیرد.');
  }
}

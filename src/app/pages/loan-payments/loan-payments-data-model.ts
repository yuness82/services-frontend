

/****************** Loan_Payments_DATA_TYPES *******************/
class LoanPaymentsFilter {
  loanTypeId?: number;
  personelNo?: number;
  letterNo?: number;
  requestStatusId?: number;
  loanRuleId?: number;
  requestTypeId?: number;
}


class LoanPaymentsDataValueModel {
  lnRuleId: number;
  documentId: number;

}


export {
  LoanPaymentsFilter,
  LoanPaymentsDataValueModel,
}
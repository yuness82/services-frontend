

/****************** loan_requests_DATA_TYPES *******************/
class LoanRequestsFilter {
  loanTypeId?: number;
  personelNo?: number;
  letterNo?: number;
  requestStatusId?: number;
  loanRuleId?: number;
  requestTypeId?: number;
}


class LoanRequestsDataValueModel {
  lnRuleId: number;
  documentId: number;

}


export {
  LoanRequestsFilter,
  LoanRequestsDataValueModel,
}


/****************** arrange-installment-period_DATA_TYPES *******************/
class ArrangeInstallmentPeriodFilter {
  loanTypeId?: number;
  personelNo?: number;
  letterNo?: number;
  requestStatusId?: number;
  loanRuleId?: number;
  requestTypeId?: number;
}


class ArrangeInstallmentPeriodDataValueModel {
  lnRuleId: number;
  documentId: number;

}


export {
  ArrangeInstallmentPeriodFilter,
  ArrangeInstallmentPeriodDataValueModel,
}
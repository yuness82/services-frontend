

/****************** Installment_DATA_TYPES *******************/
class InstallmentFilter {
  loanTypeId?: number;
  personelNo?: number;
  letterNo?: number;
  requestStatusId?: number;
  loanRuleId?: number;
  requestTypeId?: number;
}


class InstallmentDataValueModel {
  lnRuleId: number;
  documentId: number;

}


export {
  InstallmentFilter,
  InstallmentDataValueModel,
}
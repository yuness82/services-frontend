

/****************** Rule-Stop-Installment-Settlment_DATA_TYPES *******************/
class LoanConditionFilter {
  lnRuleId?: number;
  isDeleted?: boolean;
}

class LoanConditionDataValueModel {
  installmentId: number;
  lnRuleId: number;

}


export {
  LoanConditionFilter,
  LoanConditionDataValueModel,
}
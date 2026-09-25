

/****************** Rule-Stop-Installment-Settlment_DATA_TYPES *******************/
class RuleStopInstallmentSettlmentFilter {
  lnRuleId?: number;
  isDeleted?: boolean;
}

class RuleStopInstallmentSettlmentDataValueModel {
  installmentId: number;
  lnRuleId: number;

}


export {
  RuleStopInstallmentSettlmentFilter,
  RuleStopInstallmentSettlmentDataValueModel,
}
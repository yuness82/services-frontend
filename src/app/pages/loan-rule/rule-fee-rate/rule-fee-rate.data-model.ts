

/****************** Rule_Fee_Rate_TYPES *******************/
class RuleFeeRateFilter {
  lnRuleId?: number;
  isDeleted?: boolean;
}

class RuleFeeRateDataValueModel {
  id: number;
  lnRuleId: number;
  rate: number;
  fromLoanVal: string;
  toLoanVal: string;
  isDeleted: boolean;

}


export {
  RuleFeeRateFilter,
  RuleFeeRateDataValueModel,
}
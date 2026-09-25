

/****************** Rule-Gain-Rate-DATA-TYPES *******************/
class RuleGainRateFilter {
  lnRuleId?: number;
  isDeleted?: boolean;
}

class RuleGainRateDataValueModel {
  id: number;
  lnRuleId: number;
  rate: number;
  fromLoanVal: string;
  toLoanVal: string;
  isDeleted: boolean;

}


export {
  RuleGainRateFilter,
  RuleGainRateDataValueModel,
}
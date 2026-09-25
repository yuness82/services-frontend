

/****************** Rule_Surety_TYPES *******************/
class RuleSuretyFilter {
  lnRuleId?: number;
  ruleSurety?: number;
  isDeleted?: boolean;
}

class RuleSuretyDataValueModel {
  id: number;
  lnRuleId: number;
  fromAge: number;
  toAge: string;
  fromYearsOfService: string;
  toYearsOfService: boolean;
  suretyCount: number;

}


export {
  RuleSuretyFilter,
  RuleSuretyDataValueModel,
}
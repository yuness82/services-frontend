

/****************** Rule_Engine_DATA_TYPES *******************/
class RuleEngineFilter {
  loanTypeId?: number;
  isDeleted?: boolean;
}

class RuleEngineDataValueModel {
  loanTypeId: number;
  startDate: string;
  endDate: string;
  payMethodId: number;
  maxPersonAge: number;
  maxYearsOfServiceForMale: number;
  maxYearsOfServiceForFemale: number;
  minIntervalOfPayments: number;
  maxPaymentTimes: number;
  minRepaidPercent: number;
  minRepaidInstalCount: number;
  lnValFrmId: number;
  maxLnVal: number;
  isLnValChangeRequired: boolean;
  repayDurFrmId: number;
  maxRepayDur: number;
  repayPowerFrmId: number;
  hasInsur: boolean;

}


export {
  RuleEngineFilter,
  RuleEngineDataValueModel,
}
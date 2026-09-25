

/****************** Loan_Insurance_DATA_TYPES *******************/
class LoanInsuranceFilter {
  loanTypeId?: number;
  isDeleted?: boolean;
}

class LoanInsuranceDataValueModel {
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
  LoanInsuranceFilter,
  LoanInsuranceDataValueModel,
}
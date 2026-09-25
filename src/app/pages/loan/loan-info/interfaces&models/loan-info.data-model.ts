

/****************** BASE_INFO_DATA_TYPES *******************/
class LoanInfoFilter {
  loanTypeId?: number;
  loanGroupId?: number;
  loanCashTypeId?: number;
  salaryIncreaseDecreaseId?: number;
}

class LoanInfoDataValueModel {
  id: number;
  suspendGroupId: number;
  loanTypeId: number;
  fromDate: string;
  toDate: string;
  isActive: boolean;
  personalNo: number;
  comment?: string;

}


export {
  LoanInfoFilter,
  LoanInfoDataValueModel,
}
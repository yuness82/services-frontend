

/****************** Non_Payment_TYPES *******************/
class NonPaymentFilter {
  suspendGroupId?: number;
  loanTypeId?: number;
  isActive?: boolean;
  personalNo?: number;
}

class NonPaymentDataValueModel {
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
  NonPaymentFilter,
  NonPaymentDataValueModel,
}
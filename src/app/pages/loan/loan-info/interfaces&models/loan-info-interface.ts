import { BaseInterface, BaseResponseQueryInterface } from "@/@interfaces/common/BaseResponse.interface";

export interface LoanInfoInterface{
    id: number,
    loanTypeId: number,
    loanGroupId: number,
    isActive: boolean,
    fromDate: string,
    toDate: Date,
    loanCashTypeId: number,
    salaryIncreaseDecreaseId: number,
    loanTypeName: string,
    loanGroupName: string,
    loanCashTypeName: string,
    salaryIncreaseDecreaseName: string
}
export interface LoanInfoBody {
    loanTypeId: number,  
    loanGroupId: number,
    isActive: boolean,
    fromDate: string,
    toDate: string,
    loanCashTypeId: number,
    salaryIncreaseDecreaseId: number
  }
export type GetAllLoanInfoResponse = BaseResponseQueryInterface<LoanInfoInterface>

export interface LoanInfoUpdate extends BaseInterface {
    body: LoanInfoBody;
  }
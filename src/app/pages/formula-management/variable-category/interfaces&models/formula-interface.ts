import { BaseInterface, BaseResponseQueryInterface } from "@/@interfaces/common/BaseResponse.interface";

export interface VariableCategoryDataModel {
  categoryId: number;
  variableId : number;

}
export interface FormulaBody {
  loanTypeId: number,
  loanGroupId: number,
  isActive: boolean,
  fromDate: string,
  toDate: string,
  loanCashTypeId: number,
  salaryIncreaseDecreaseId: number
}
export type GetAllFormulaResponse = BaseResponseQueryInterface<VariableCategoryDataModel>

export interface FormulaUpdate extends BaseInterface {
  body: FormulaBody;
}
import { FormGroup } from "@angular/forms";

export class CheckSumPercents {
  static isSumPercentsEqual100(
    form: FormGroup,
    tableData
  ): { [key: string]: boolean } | null {
    let sumPercent: any = {};
    const ArrayvalueForm = Object.values(form.value);
    ArrayvalueForm.map((item, index) => {
      let IdconditionType = tableData[index]?.conditionType;
      let numberSum = +item;
      let prevSum = sumPercent[IdconditionType]?.sum
        ? sumPercent[IdconditionType]?.sum
        : 0;
   
      sumPercent = {
        ...sumPercent,
        [IdconditionType]: {
          sum: prevSum + numberSum,
        },
      };
    });
   
    if (Object.values(sumPercent).findIndex((i:any)=>i.sum!=100)== -1) {
      console.log("Object.values(sumPercent)",Object.values(sumPercent))
      return null;
    }

    return { SumPercentsEqual100: true };
  }
}

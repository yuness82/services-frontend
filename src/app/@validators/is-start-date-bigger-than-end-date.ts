import { AbstractControl } from "@angular/forms";
export class DateValodatpr{
    static IsStartDateBiggerThanEndDate(c:any):{[key:string]:boolean}| null{
        const startDate=c._parent?.value.startDate;
        const endDate=c.value;
        if(startDate<endDate){
            return null
        }
        return {'InvalidEndDate':true}
    }
}

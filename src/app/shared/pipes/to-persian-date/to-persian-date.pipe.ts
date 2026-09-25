import { Pipe, PipeTransform } from "@angular/core";
import moment from "jalali-moment";

@Pipe({
  name: "toPersianDate",
})
export class ToPersianDatePipe implements PipeTransform {
  transform(value: string, ...args: unknown[]): unknown {
    if(!value)return null
    return moment
      .from(value as string, "en")
      .locale("fa")
      .format("YYYY/MM/DD");
  }
}

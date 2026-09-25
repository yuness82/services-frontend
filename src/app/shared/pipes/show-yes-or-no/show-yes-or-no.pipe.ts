import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
  name: "showYesOrNoPipe",
})
export class ShowYesOrNoPipe implements PipeTransform {
  transform(value: string): any {    
    return value ? "بله" : "خیر"
  }
}



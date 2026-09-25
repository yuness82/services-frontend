import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ToPersianDatePipe } from "./to-persian-date.pipe";

@NgModule({
  declarations: [ToPersianDatePipe],
  imports: [CommonModule],
  exports: [ToPersianDatePipe],
  providers: [ToPersianDatePipe],
})
export class ToPersianDateModule {}

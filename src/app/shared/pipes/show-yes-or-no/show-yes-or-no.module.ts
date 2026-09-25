import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import {ShowYesOrNoPipe  } from "./show-yes-or-no.pipe";

@NgModule({
  declarations: [ShowYesOrNoPipe],
  imports: [CommonModule],
  exports: [ShowYesOrNoPipe],
  providers: [],
})
export class ShowYesOrNoModule {}

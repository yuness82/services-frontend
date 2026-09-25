import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";

import { UiMessageErrComponent } from "./ui-message-err.component";

@NgModule({
  declarations: [UiMessageErrComponent],
  imports: [CommonModule],

  providers: [],
  exports: [UiMessageErrComponent],
})
export class UiMessageErrModule {}

import { Component, Input } from "@angular/core";

@Component({
  selector: "aja-ui-message-err",

  template: `<span class="text-red-600 p-1" *ngIf="shouldChecked()">{{
    errorMessageText
  }}</span>`,
  styleUrls: [],
})
export class UiMessageErrComponent {
  @Input() control: any;

  errorMessageText: string = "";

  constructor() {}

  shouldChecked():boolean {
    if (
      (this.control && this.control.touched) ||
      (this.control && this.control.dirty)
    ) {
      if (this.control.errors?.required) {
        this.errorMessageText = "اجباری می باشد ";
        return true;
      } else if (this.control.errors?.max) {
        this.errorMessageText = "مقدار باید کمتر باشد";
        return true;
      } else if (this.control.errors?.min) {
        this.errorMessageText = "مقدار باید بیشتر باشد";
        return true;
      } else if (this.control.errors?.InvalidEndDate) {
        this.errorMessageText = "تاریخ پایان باید بزرگتر از تاریخ شروع باشد ";
        return true;
      } else if (this.control.errors) {
        this.errorMessageText = "لطفا مقدار فیلد را صحیح وارد کنید";
        return true;
      }
      return false;
    }
  }
}

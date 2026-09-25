import { Component, Input } from "@angular/core";

@Component({
  selector: "aja-ui-massage-err",

  template: `<span class="text-danger" *ngIf="shouldChecked()">{{
    errorMessageText
  }}</span>`,
  styleUrls: ["./ui-massage-err.component.scss"],
})
export class UiMassageErrComponent {
  @Input() control: any;

  errorMessageText: string = "";

  constructor() { }

  shouldChecked(): boolean {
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
      } else if (this.control.errors?.FiveDays) {
        this.errorMessageText = "تاریخ انتخابی میتواند حداکثر 5 روز از تاریخ روز بزرگتر باشد";
        return true;
      } else if (this.control.errors?.TwentyDays) {
        this.errorMessageText = "تاریخ انتخابی میتواند حداکثر 20 روز از تاریخ روز بزرگتر باشد";
        return true;
      } else if (this.control.errors?.DateSmallerThanNowNotAlowed) {
        this.errorMessageText = "تاریخ انتخابی نباید از تاریخ روز کوچکتر باشد";
        return true;
      } else if (this.control.errors?.SmallerThanTransferDateNotAllowed) {
        this.errorMessageText = "تاریخ انتخابی نباید از تاریخ انتقال کوچکتر باشد";
        return true;
      } else if (this.control.errors) {
        this.errorMessageText = "لطفا مقدار فیلد را صحیح وارد کنید";
        return true;
      }
      return false;
    }
  }
}

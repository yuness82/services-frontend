import { Component, Input } from "@angular/core";
import { DynamicDialogConfig, DynamicDialogRef } from "primeng/dynamicdialog";
@Component({
  selector: "confirmation-modal",
  templateUrl: "confirmation-modal.template.html",
  styleUrls: ["confirmation-modal.style.scss"],
})
export class ConfirmationModalComponent {
  title?: string = "هشدار";
  bodyContent?: string = "آیا از انجام این عملیات اطمینان دارید ؟";
  confirmButtonText?: string = "بله";
  confirmButtonStatus?: string = "danger";
  rejectButtonText?: string = "خیر";
  rejectButtonStatus?: string = "primary";

  constructor(protected ref: DynamicDialogRef, public config: DynamicDialogConfig) {
    this.title = config?.data?.title
    this.bodyContent = config?.data?.bodyContent
    this.confirmButtonText = config?.data?.confirmButtonText
    this.confirmButtonStatus = config?.data?.confirmButtonStatus
    this.rejectButtonText = config?.data?.rejectButtonText
    this.rejectButtonStatus = config?.data?.rejectButtonStatus
  }

  dismiss(res: true | null = null) {
    this.ref.close(res);
  }

  onClickConfirm() {
    this.dismiss(true);
  }
}

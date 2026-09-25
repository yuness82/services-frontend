
import { Component, OnInit } from '@angular/core';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { NotificationService } from '@/@services/notification/notification.service';
import { SecurityContextService } from '@/@services/security-context.service';
type SystemNotification = {
  Id: number,
  SystemId: number,
  NotificationTitle: string,
  PriorityId: number,
  StartDate: Date,
  EndDate: Date

}
@Component({
  selector: 'app-confirm-entry',
  templateUrl: './confirm-entry.component.html',
  styleUrls: ['./confirm-entry.component.scss']
})
export class ConfirmEntryComponent implements OnInit {
  systemNotification: SystemNotification;
  systemNotificationIds: number[];
  loading = false;
  constructor(
    public ref: DynamicDialogRef,
    public config: DynamicDialogConfig,
    public notificationService: NotificationService,
    private securityContext: SecurityContextService
  ) { }
  userName: string;
  systemName: string = 'خدمات و وام';
  clientId: number;
  ngOnInit(): void {
    this.userName = this.config.data?.userName ? this.config.data?.userName : 'کاربر';
    this.clientId = this.config.data?.clientId ? this.config.data?.clientId : '21';
    this.getStstmNotification(this.clientId);
  }
  confirm() {
    this.ref.close({ systemNotificationIds: this.systemNotificationIds, systemId: this.clientId });
  }
  getStstmNotification(clientId: number) {
    this.notificationService.getStystemNotification(clientId).subscribe((res) => {
      this.loading = true;
      this.systemNotification = res.data;
      this.systemNotificationIds = res?.data?.map((item) => item.id);
    });
  }
}

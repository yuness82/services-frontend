import { AuthService } from "@/@services/auth-service/auth.service";
import { NotificationService } from "@/@services/notification/notification.service";
import { SecurityContextService } from "@/@services/security-context.service";
import { ConfirmEntryComponent } from "@/components/confirm-entry/confirm-entry.component";
import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { DialogService } from "primeng/dynamicdialog";


@Component({ template: '' })
export class SigningOidcComponent implements OnInit {
  constructor(
    private auth: AuthService, private router: Router,
    private securityContextService: SecurityContextService,
    public dialogService: DialogService,
    private notificationService: NotificationService) { }

  async ngOnInit(): Promise<void> {
    const destination = await this.auth.completeLogin();
    if (!destination) return;
    const isLoginBefor = this.getSessionData('isLoginBefor', 1000 * 60 * 60)//one hours
    if (!isLoginBefor) {
      sessionStorage.setItem('login_status', 'true')
      this.securityContextService.decodeJwtToken();
      this.openConfirmDialog(this.securityContextService.userSecurityContext?.name, this.securityContextService.userSecurityContext?.clientId)

    }
    await this.router.navigateByUrl(destination, { replaceUrl: true });
  }
  openConfirmDialog(userName: string, ClientId: number) {
    this.dialogService
      .open(ConfirmEntryComponent, {
        data: {
          userName,
          clientId: ClientId,
        },
        width: "40%",
        contentStyle: {
          padding: "0",
          height: "auto",
          "border-radius": "5px",
          overflow: "visible",
        },
        closable: false,
        showHeader: false,
      })
      .onClose.subscribe((res: any) => {
        if (!res) return;
        this.setSessionData('isLoginBefor', true)
        this.notificationService.insertToSeenNotification(res.systemId, res.systemNotificationIds).subscribe(result => {
        })
      });
  }

  setSessionData(key: any, value: any) {
    sessionStorage.setItem(key, JSON.stringify({
      value,
      timestamp: new Date().getTime()
    }))
  }

  getSessionData(key, maxAge) {
    const item = JSON.parse(sessionStorage.getItem(key))
    if (!item) return null

    const now = new Date().getTime()
    if (now - item.timestamp > maxAge) {
      sessionStorage.removeItem(key)
      return null
    }
    return item.value
  }

}

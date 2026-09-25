import { SecurityContextService } from './../../@services/security-context.service';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormControl } from '@angular/forms';
import { DialogService } from 'primeng/dynamicdialog';
import { NotificationService } from '@/@services/notification/notification.service';
import { ConfirmEntryComponent } from '@/components/confirm-entry/confirm-entry.component';

@Component({
    selector: 'aja-auth',
    templateUrl: './auth.component.html',
})
export class AuthComponent implements OnInit {
    dateValue = new FormControl();
    constructor(
        private activatedRoute: ActivatedRoute,
        private router: Router,
        private securityContextService: SecurityContextService,
        public dialogService: DialogService,
        private notificationService:NotificationService

    ) {}

    ngOnInit(): void {
        this.activatedRoute.queryParams.subscribe((res: any) => {
            if (res && res.token) {
                localStorage.setItem(
                    'extended_access_token',
                    `Bearer ${res.token}`
                );
                localStorage.setItem('refresh_token', res.refresh_token);
                sessionStorage.setItem('login_status','true')                
                this.securityContextService.decodeJwtToken();
                this.openConfirmDialog(this.securityContextService.userSecurityContext.username,this.securityContextService.userSecurityContext.clientId)
                if (res && (res.loadSubSystem as boolean)) {
                    this.router.navigate([`load-subsystem`], {
                        queryParams: res,
                    });
                } else {
                    this.router.navigate(['/']);
                }
            } else {
                return;
            }
        });
    }
    openConfirmDialog(userName: string, ClientId: number) {
        this.dialogService
          .open(ConfirmEntryComponent, {
            data: {
              userName,
              ClientId,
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
          .onClose.subscribe((res:any) => {
            this.notificationService.insertToSeenNotification(res.systemId,res.systemNotificationIds).subscribe(result=>{
            })
          });
      }
}

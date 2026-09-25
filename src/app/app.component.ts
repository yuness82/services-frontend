import { AfterViewInit, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MessageService, PrimeNGConfig } from 'primeng/api';
import { DataBusService } from './@services/data-bus.service';
import { ToastService } from './@services/toast.service';
@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
})
export class AppComponent implements OnInit, AfterViewInit {
    constructor(
        private messageService: MessageService,
        private toastService: ToastService,
        private router: Router,
        private databus: DataBusService,
        private primengConfig: PrimeNGConfig,
    ) {}
    blocked: boolean;
    showCancelButton: boolean = false;
    subs = [];
    
    ngOnInit() {
        this.primengConfig.ripple = true;
        this.databus.onAction.subscribe((dd) => {
            if (dd?.action == 'newRequest') this.subs.push(dd.payload);
        });
        this.toastService.toastObservable.subscribe((res) => {
            res.map((item) => {
                this.messageService.add({
                    key: 'error-response',
                    severity: 'error',
                    summary: 'خطا',
                    detail: item.message,
                    life: 5000,
                });
            });
        });
    }

    ngAfterViewInit(): void {
        this.router.events.subscribe((ev) => {
            if (ev.toString().includes('NavigationStart')) {
                if (window['Pace']) {
                    window['Pace'].once('start', (a, b, c, d) => {
                        this.blocked = true;
                        setTimeout(() => (this.showCancelButton = true), 10000);
                    });
                    window['Pace'].once('done', (a, b, c, d) => {
                        this.blocked = false;
                        this.showCancelButton = false;
                    });
                }
            }
        });

        // this.sseService.getSystemNotifications();
        // this.sseService.systemMessage.subscribe({
        //     next: (value) => {
        //         if (value) {
        //           let systemMessages: any[] = JSON.parse(localStorage.getItem('systemMessages')) ?? [];
        //           if (systemMessages.length === 10) {
        //               systemMessages.pop()
        //           }
        //           systemMessages.push(value);
        //           localStorage.setItem('systemMessages', JSON.stringify(systemMessages));
        //         }
              
        //     },
        //     error: (err) => {
        //         console.log(err);
        //     },
        // });
    }

    onClickCancelLoading() {
        this.subs.map((dd) => dd.complete('destroyed'));
    }
}

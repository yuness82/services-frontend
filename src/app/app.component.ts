import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationError, NavigationStart, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { MessageService, PrimeNGConfig } from 'primeng/api';
import { DataBusService } from './@services/data-bus.service';
import { ToastService } from './@services/toast.service';
@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
})
export class AppComponent implements OnInit, AfterViewInit, OnDestroy {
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
    navigationFailed = false;
    private readonly subscriptions = new Subscription();
    
    ngOnInit() {
        this.primengConfig.ripple = true;
        this.subscriptions.add(this.router.events.subscribe(event => {
            if (event instanceof NavigationStart) this.navigationFailed = false;
            if (event instanceof NavigationError) this.navigationFailed = true;
        }));
        this.subscriptions.add(this.databus.onAction.subscribe((dd) => {
            if (dd?.action == 'newRequest') this.subs.push(dd.payload);
        }));
        this.subscriptions.add(this.toastService.toastObservable.subscribe((res) => {
            res.map((item) => {
                this.messageService.add({
                    key: 'error-response',
                    severity: 'error',
                    summary: 'خطا',
                    detail: item.message,
                    life: 5000,
                });
            });
        }));
    }

    ngAfterViewInit(): void {
        this.subscriptions.add(this.router.events.subscribe((ev) => {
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
        }));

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
    retryNavigation() { window.location.reload(); }
    ngOnDestroy() { this.subscriptions.unsubscribe(); }
}

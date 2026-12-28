import { LocalstorageService } from '@/@services/localstorage.service';
import { SseService } from '@/@services/sse/sse.service';
import { AfterViewInit, OnDestroy, Component, ElementRef, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { MenuItem, PrimeIcons } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { LayoutService } from '../service/app.layout.service';
import { Router } from '@angular/router';
import { SystemMessage } from '@/@interfaces/system-interfaces/Sse.interface';
import { SystemResourceService } from '@/@services/system-id.service';
import { skip, Subject, takeUntil } from 'rxjs';
import { SecurityContextService } from '@/@services/security-context.service';
import { AuthService } from '@/@services/auth-service/auth.service';
import { EnterpriseThemeService } from '../../foundation/ui/enterprise-theme.service';
import { BrandIntroService } from '../../foundation/ui/diamond-logo/brand-intro.service';

@Component({
    selector: 'app-topbar',
    templateUrl: './app.topbar.component.html',
    styleUrls: ['./app.topbar.styles.scss'],
})
export class AppTopBarComponent implements AfterViewInit, OnInit, OnChanges, OnDestroy {
    private destroyed = new Subject<void>();
    ngOnDestroy() { this.destroyed.next(); this.destroyed.complete(); }
    items!: MenuItem[];
    profileMenuItems: MenuItem[];
    notificationMenuItems: MenuItem[] = [];
    unreadNotificationCount: number = 0;
    notificationVisibility: boolean = false;
    systemMessages: SystemMessage[] = [];

    @ViewChild('menubutton') menuButton!: ElementRef;

    @ViewChild('topbarmenubutton') topbarMenuButton!: ElementRef;

    @ViewChild('topbarmenu') menu!: ElementRef;

    @ViewChild('notifBoxHolderEl', { static: true }) notifBoxHolderEl: ElementRef;
    @ViewChild('brandTarget', { static: true }) brandTarget!: ElementRef<HTMLElement>;
    headerLogoVisible = true;
    userInfo: any;

    constructor(
        public layoutService: LayoutService,
        public theme: EnterpriseThemeService,
        private router: Router,
        private localstorageService: LocalstorageService,
        private systemResourceService: SystemResourceService,
        private securitySerivce:SecurityContextService,
        private authService: AuthService,
        private sseService: SseService,
        private brandIntroService: BrandIntroService
    ) {
        this.headerLogoVisible = !this.brandIntroService.shouldPlayIntro();
        securitySerivce.userSecurityContext$.pipe(takeUntil(this.destroyed)).subscribe(res=>{
            this.userInfo=res
        }) 
        this.profileMenuItems=[
            {
                label: 'خروج',
                icon: PrimeIcons.SIGN_OUT,
                command: () => this.logout(),
            },
        ]
    }

    ngOnInit(): void {
        this.sortMessages();
        // this.sseService.getAllSystemNotifications();
    }

    ngAfterViewInit(): void {
        this.sseService.systemMessage.pipe(skip(2), takeUntil(this.destroyed)).subscribe({
            next: (value) => {
                if (Array.isArray(value) && value.length) {
                    this.systemMessages = value;
                    this.calcUnreadMessages();
                    const selectedResource = this.systemResourceService.findResourceIdLink(value[0].systemResourceId);

                    if (selectedResource == location.hash.replace("#", ""))
                        location.reload();

                }
            },
            error: (err) => {
                this.notificationVisibility = false;
            },
        });
    }

    ngOnChanges(changes: SimpleChanges): void {
        // No user/security context is logged.
    }

    sortMessages() {
        this.systemMessages = this.getSystemMessages() ?? [];
        this.systemMessages = this.systemMessages.sort((a, b) => {
            if (a === b) {
                return 0;
            } else if (a) {
                return -1;
            } else {
                return 1;
            }
        });
        this.calcUnreadMessages();
    }

    getSystemMessages() {
        try {
            const stored: unknown = JSON.parse(localStorage.getItem('systemMessages') ?? '[]');
            return Array.isArray(stored)
                ? stored.filter(item => item && typeof item === 'object' && typeof item.isRead === 'boolean')
                : [];
        } catch {
            return [];
        }
    }

    onBrandIntroCompleted(): void {
        this.headerLogoVisible = true;
    }

    logout(): void {
        this.brandIntroService.reset();
        this.authService.logout()
    }

    calcUnreadMessages() {
        
        this.unreadNotificationCount = this.systemMessages.filter((item) => !item.isRead).length;
    }

    handleClickNotifItem(notifDetail: { id: number; resourceId: number }) {
        this.calcUnreadMessages();

        if (!this.systemResourceService.isResourceSame(notifDetail.resourceId)) {
            const selectedResource = this.systemResourceService.findResourceIdLink(notifDetail.resourceId);
            if (!selectedResource) return;
            if (selectedResource == location.hash.replace("#", ""))
                location.reload();
            else
                this.router.navigateByUrl(selectedResource);
        }
    }

    onConfigButtonClick() {
        this.layoutService.showConfigSidebar();
    }

    toggleNotificationPanel() {
        if (this.notificationVisibility) {
            localStorage.setItem('systemMessages', JSON.stringify(this.systemMessages));
        }
        this.notificationVisibility = !this.notificationVisibility;
    }

    closeNotificationPanel() {
        if (this.notificationMenuItems) this.notificationVisibility = false;
    }

    generateNotificationSystem(notificationStatus: boolean): string {
        return notificationStatus ? 'عملیات با موفقیت انجام شد' : 'عملیات با خطا مواجه گردید و انجام نشد';
    }
}

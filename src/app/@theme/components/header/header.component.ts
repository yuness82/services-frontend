import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { NbMediaBreakpointsService, NbMenuService, NbSidebarService, NbThemeService } from '@nebular/theme';
import { filter, map, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { LocalstorageService } from '../../../@services/localstorage.service';
import { environment } from '../../../../environments/environment';
import { SecurityContextService } from '../../../@services/security-context.service';
import { UserSecurityContext } from '../../../@models/user-security-context.model';
import { SystemResourceService } from '../../../@services/system-id.service';
import { MenuItemRes } from '../../../@interfaces/system-interfaces/MenuItem.interface';
import { Router } from '@angular/router';
import { MenuItem } from 'primeng/api';
import {SystemMessage} from "@/@interfaces/system-interfaces/Sse.interface";
import {LayoutService} from "@/layout/service/app.layout.service";
import {SseService} from "@/@services/sse/sse.service";

@Component({
    selector: 'ngx-header',
    styleUrls: ['./header.component.scss'],
    templateUrl: './header.component.html',
})
export class HeaderComponent implements OnInit, OnDestroy, AfterViewInit {

    private destroy$: Subject<void> = new Subject<void>();
    userPictureOnly: boolean = false;
    userContext: UserSecurityContext;
    notificationVisibility: boolean = false;
    unreadNotificationCount: number = 0;
    systemMessages: SystemMessage[] = [];
    notificationMenuItems: MenuItem[] = [];

    @ViewChild('notifBoxHolderEl') notifBoxHolderEl: ElementRef;

    user: any;

    themes = [
        {
            value: 'default',
            name: 'روشن',
        },
        {
            value: 'dark',
            name: 'تاریک',
        },
        {
            value: 'cosmic',
            name: 'کیهانی',
        },
        {
            value: 'corporate',
            name: 'شرکتی',
        },
    ];

    currentTheme = 'default';

    userMenu = [{ title: 'خروج', id: 2 }];

    constructor(private sidebarService: NbSidebarService,
                private menuService: NbMenuService,
                private themeService: NbThemeService,
                private layoutService: LayoutService,
                private localstorageService: LocalstorageService,
                private breakpointService: NbMediaBreakpointsService,
                // private sseService: SseService,
                private router: Router,
                private systemResourceService: SystemResourceService,
                private securityContextService: SecurityContextService) {
    }

    async ngAfterViewInit() {

        // this.sseService.systemMessage.subscribe({
        //     next: (value: SystemMessage[]) => {
        //         if (value) {
        //             const sysResourceId = value[value.length - 1]?.SystemResourceId;
        //             if (sysResourceId) {
        //                 this.systemResourceService.isResourceSame(sysResourceId);
        //             }
        //             this.systemMessages = value;
        //
        //             this.calcUnreadMessages();
        //         }
        //     },
        //     error: (err) => {
        //     },
        // });

    }

    logout(): void {
        this.localstorageService.removeItem('extended_access_token');
        window.location.href = `${environment.oauthApiUrl}client/system/logout`
    }

    isChildrenPropertyExist(o: MenuItemRes) {
        return Object.keys(o).findIndex((key) => key === 'children') > -1;
    }

    // calcUnreadMessages() {
    //     this.unreadNotificationCount = this.systemMessages.filter((item) => !item.IsRead).length;
    // }

    // handleClickNotifItem(notifDetail: { id: number; resourceId: number }) {
    //     this.calcUnreadMessages();
    //
    //     if (!this.systemResourceService.isResourceSame(notifDetail.resourceId)) {
    //         const selectedResource = this.systemResourceService.findResourceIdLink(notifDetail.resourceId);
    //         this.router.navigateByUrl(selectedResource);
    //     }
    // }

    // toggleNotificationPanel() {
    //
    //     // if (this.notificationVisibility) {
    //     //     localStorage.setItem('systemMessages', JSON.stringify(this.systemMessages));
    //     // }
    //     // this.notificationVisibility = !this.notificationVisibility;
    // }

    ngOnInit() {

        // this.sseService.systemMessage.subscribe(value => {
        //     const resourceDetail = this.systemResourceService.getSelectedResourceDetails();
        // })

        this.securityContextService.userSecurityContext$.subscribe((res: UserSecurityContext) => {
            this.userContext = res;
        })

        this.menuService.onItemClick().
        pipe(
            filter(({ tag }) => tag === 'my-context-menu'),
            map(({ item }) => item),
        )
            .subscribe((item: any) => {
                switch (item.id) {
                    case 1:
                        break;
                    case 2:
                        this.logout();
                        break;
                }
            })

        this.currentTheme = this.themeService.currentTheme;

        const { xl } = this.breakpointService.getBreakpointsMap();
        this.themeService.onMediaQueryChange()
            .pipe(
                map(([, currentBreakpoint]) => currentBreakpoint.width < xl),
                takeUntil(this.destroy$),
            )
            .subscribe((isLessThanXl: boolean) => this.userPictureOnly = isLessThanXl);

        this.themeService.onThemeChange()
            .pipe(
                map(({ name }) => name),
                takeUntil(this.destroy$),
            )
            .subscribe(themeName => this.currentTheme = themeName);
    }

    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
    }

    changeTheme(themeName: string) {
        this.themeService.changeTheme(themeName);
    }

    getSystemMessages() {
        return JSON.parse(localStorage.getItem('systemMessages'));
    }

    toggleSidebar(): boolean {
        this.sidebarService.toggle(true, 'menu-sidebar');
        // this.layoutService.changeLayoutSize();

        return false;
    }


    closeNotificationPanel() {
        if (this.notificationMenuItems) this.notificationVisibility = false;
    }

    // generateNotificationSystem(notificationStatus: boolean, systemResourceId: number): string {
    //
    //     let selectedResourceLabel = '';
    //     // const selectedResource = this.systemResourceService.findResourceBySystemResourceId(systemResourceId);
    //     // if (selectedResource) selectedResourceLabel = selectedResource.label; UNCOMMENT WHEN NEBULAR REMOVED! THEN REMOVE LINE BELOW
    //     // if (selectedResource) selectedResourceLabel = selectedResource.title;
    //
    //     return notificationStatus
    //         ? `عملیات "${selectedResourceLabel}" با موفقیت انجام شد`
    //         : `عملیات "${selectedResourceLabel}" با خطا مواجه گردید و انجام نشد`;
    // }
}

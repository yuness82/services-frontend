import { MenuItemRes } from '@/@interfaces/system-interfaces/MenuItem.interface';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { LayoutService } from '../service/app.layout.service';
import { MenuService } from './app.menu.service';
import { SystemResourceService } from '@/@services/system-id.service';
import { SecurityContextService } from '@/@services/security-context.service';
import { PermissionService } from '@/@services/permission.service';
import { AuthService } from '@/@services/auth-service/auth.service';
import { flat } from '@/@helpers/MenuFlattener.helper';
import { Subject, Subscription, of } from 'rxjs';
import { catchError, distinctUntilChanged, exhaustMap, map, startWith, switchMap, tap } from 'rxjs/operators';

@Component({
    selector: 'app-menu',
    templateUrl: './app.menu.component.html',
    styleUrls: ['./app.menu.styles.scss'],
})
export class AppMenuComponent implements OnInit, OnDestroy {
    model: MenuItem[] = [];
    loading = true;
    error = '';
    authenticated = false;
    private readonly retry = new Subject<void>();
    private readonly subscriptions = new Subscription();

    constructor(
        public layoutService: LayoutService,
        private menuService: MenuService,
        private systemResourceIdService: SystemResourceService,
        private securitycontextService: SecurityContextService,
        private permissionService: PermissionService,
        private auth: AuthService,
    ) {}

    ngOnInit(): void {
        this.subscriptions.add(this.auth.authentication$.pipe(
            map(user => user && !user.expired && user.access_token
                ? JSON.stringify([user.profile.iss, user.profile.sub, user.profile.aud]) : null),
            distinctUntilChanged(),
            switchMap(session => {
                this.menuService.setSession(session);
                this.authenticated = session !== null;
                this.error = '';
                this.model = [];
                this.permissionService.permissionsRoutes = [];
                this.systemResourceIdService.setSystemResources([]);
                if (!session) { this.loading = false; return of(null); }
                this.securitycontextService.decodeJwtToken();
                return this.retry.pipe(
                    startWith(undefined),
                    exhaustMap(() => {
                        this.loading = true;
                        this.error = '';
                        return this.menuService.loadMenu().pipe(
                            tap(() => this.loading = false),
                            catchError(error => {
                                this.loading = false;
                                this.error = error?.name === 'TimeoutError'
                                    ? 'دریافت منوی الماس بیش از ۳۰ ثانیه طول کشید. اتصال سرویس را بررسی و دوباره تلاش کنید.'
                                    : error?.message === 'ALMAS_MENU_RESPONSE_INVALID'
                                    ? 'پاسخ منوی مرکزی معتبر نیست. لطفاً موضوع را به پشتیبانی اطلاع دهید.'
                                    : 'دریافت منوی الماس انجام نشد. دوباره تلاش کنید.';
                                return of(null);
                            }),
                        );
                    }),
                );
            }),
        ).subscribe(menus => {
            this.model = menus ? this.mapDataToPrimeMenuItemModel(menus) : [];
            this.permissionService.permissionsRoutes = menus ? flat({ children: menus }) : [];
            this.systemResourceIdService.setSystemResources(this.model);
        }));
    }

    mapDataToPrimeMenuItemModel(menuData: MenuItemRes[]): MenuItem[] {
        return menuData.map(item => {
            const children = item.children?.length ? this.mapDataToPrimeMenuItemModel(item.children) : undefined;
            // Only local real links returned by ALMAS; never manufacture navigation grants.
            const link = item.link && /^\/(?!\/)/.test(item.link) && !/[\\\u0000-\u001f]/.test(item.link)
                ? item.link : undefined;
            const icon = item.icon?.trim();
            return {
                label: item.title,
                icon: icon ? (icon.split(/\s+/).includes('pi') ? icon : `pi ${icon}`) : undefined,
                items: children,
                routerLink: children ? undefined : link,
                disabled: !children && !link,
                resourceCode: item.resourceCode,
                resourceId: item.resourceId,
                command: () => this.systemResourceIdService.setSelectedResourceDetails({
                    resourceId: item.resourceId, link: item.link,
                }),
            };
        });
    }

    getRoutes(): void { this.retry.next(); }
    ngOnDestroy(): void { this.subscriptions.unsubscribe(); this.retry.complete(); }
}

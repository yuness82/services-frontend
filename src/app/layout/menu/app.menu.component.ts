import { MenuItemRes } from '@/@interfaces/system-interfaces/MenuItem.interface';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filterMenu } from './menu-presentation';
import { canonicalMenuPath } from '../../foundation/ui/authorized-navigation';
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
    visibleModel: MenuItem[] = [];
    query = '';
    loading = true;
    error = '';
    authenticated = false;
    private readonly retry = new Subject<boolean>();
    private readonly subscriptions = new Subscription();

    constructor(
        public layoutService: LayoutService,
        private menuService: MenuService,
        private systemResourceIdService: SystemResourceService,
        private securitycontextService: SecurityContextService,
        private permissionService: PermissionService,
        private auth: AuthService,
        private router: Router,
    ) {}

    ngOnInit(): void {
        this.subscriptions.add(this.router.events.subscribe(event => {
            if (event instanceof NavigationEnd) this.updateVisibleMenu();
        }));
        this.subscriptions.add(this.auth.authentication$.pipe(
            map(user => user && !user.expired && user.access_token
                ? JSON.stringify([user.profile.iss, user.profile.sub, user.profile.aud]) : null),
            distinctUntilChanged(),
            switchMap(session => {
                this.menuService.setSession(session);
                this.authenticated = session !== null;
                this.error = '';
                this.model = [];
                this.visibleModel = [];
                this.query = '';
                this.permissionService.permissionsRoutes = [];
                this.systemResourceIdService.setSystemResources([]);
                if (!session) { this.loading = false; return of(null); }
                this.securitycontextService.decodeJwtToken();
                return this.retry.pipe(
                    startWith(false),
                    exhaustMap(refresh => {
                        this.loading = true;
                        this.error = '';
                        if (refresh) {
                            this.model = []; this.visibleModel = [];
                            this.permissionService.permissionsRoutes = [];
                            this.systemResourceIdService.setSystemResources([]);
                        }
                        return this.menuService.loadMenu(refresh).pipe(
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
            const list = menus ?? [];
            this.model = menus ? this.mapDataToPrimeMenuItemModel(list) : [];
            this.permissionService.permissionsRoutes = menus ? flat({ children: list }) : [];
            this.systemResourceIdService.setSystemResources(this.model);
            this.updateVisibleMenu();
        }));
    }

    mapDataToPrimeMenuItemModel(menuData: MenuItemRes[]): MenuItem[] {
        return menuData.map(item => {
            const children = item.children?.length ? this.mapDataToPrimeMenuItemModel(item.children) : undefined;
            // Only local real links returned by ALMAS; never manufacture navigation grants.
            const link = item.link && /^\/(?!\/)/.test(item.link) && !/[\\\u0000-\u001f]/.test(item.link)
                ? canonicalMenuPath(item.link) : undefined;
            const icon = item.icon?.trim();
            return {
                label: item.title,
                icon: icon ? (icon.split(/\s+/).includes('pi') ? icon : `pi ${icon}`) : undefined,
                items: children,
                routerLink: children ? undefined : link,
                routerLinkActiveOptions: { paths: 'exact', queryParams: 'ignored', fragment: 'ignored', matrixParams: 'ignored' },
                disabled: !children && !link,
                resourceCode: item.resourceCode,
                resourceId: item.resourceId,
                command: () => this.systemResourceIdService.setSelectedResourceDetails({
                    resourceId: item.resourceId, link: item.link,
                }),
            };
        });
    }

    private readonly backToHubItem: MenuItem = {
        label: 'صفحه اصلی سامانه',
        icon: 'pi pi-arrow-right',
        routerLink: '/hub',
    };

    private filterByActiveSubsystem(items: MenuItem[]): MenuItem[] {
        const url = (this.router.url || '').split('?')[0].split('#')[0];
        const inEvents = url === '/events' || url.startsWith('/events/');
        const inHousing = url === '/housing' || url.startsWith('/housing/');
        const inRecreation = url === '/recreation' || url.startsWith('/recreation/');

        const matchSubsystem = (link?: string): boolean => {
            if (!link) return false;
            const path = String(link);
            if (inEvents) return path === '/events' || path.startsWith('/events/');
            if (inHousing) return path === '/housing' || path.startsWith('/housing/');
            if (inRecreation) return path === '/recreation' || path.startsWith('/recreation/');
            return (
                !path.startsWith('/events') &&
                !path.startsWith('/housing') &&
                !path.startsWith('/recreation')
            );
        };

        const prune = (nodes: MenuItem[]): MenuItem[] => {
            const out: MenuItem[] = [];
            for (const node of nodes) {
                if (node.items?.length) {
                    const kids = prune(node.items);
                    if (kids.length) out.push({ ...node, items: kids });
                } else {
                    const link = typeof node.routerLink === 'string' ? node.routerLink : undefined;
                    if (matchSubsystem(link)) out.push(node);
                }
            }
            return out;
        };

        return [...prune(items), { label: 'درگاه اصلی', items: [this.backToHubItem] }];
    }

    updateVisibleMenu(): void {
        const expandActive = (items: MenuItem[]): boolean => {
            let active = false;
            for (const item of items) {
                const childActive = item.items ? expandActive(item.items) : false;
                const ownActive = !!item.routerLink && this.router.isActive(item.routerLink, {
                    paths: 'exact', queryParams: 'ignored', fragment: 'ignored', matrixParams: 'ignored',
                });
                item.expanded = childActive;
                active = active || ownActive || childActive;
            }
            return active;
        };
        expandActive(this.model);
        const scoped = this.filterByActiveSubsystem(this.model);
        this.visibleModel = filterMenu(scoped, this.query);
    }
    getRoutes(refresh = false): void { this.retry.next(refresh); }
    ngOnDestroy(): void { this.subscriptions.unsubscribe(); this.retry.complete(); }
}

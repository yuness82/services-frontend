import { environment } from '../../../environments/environment';
import { developmentNavigation } from '../../foundation/navigation/loan-navigation';
import { MenuItemRes } from '@/@interfaces/system-interfaces/MenuItem.interface';
import MenuResponse from '@/@interfaces/system-interfaces/MenuResponse.interface';
import { Component, OnInit } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { LayoutService } from '../service/app.layout.service';
import { MenuService } from './app.menu.service';
import { SystemResourceService } from '@/@services/system-id.service';
import { SecurityContextService } from '@/@services/security-context.service';
import { flat } from '@/@helpers/MenuFlattener.helper';
import { map } from 'rxjs';
import { PermissionService } from '@/@services/permission.service';
import {SseService} from "@/@services/sse/sse.service";

interface CustomMenuInterface extends MenuItem {
    resourceId: number,
    resourceCode: string
}

@Component({
    selector: 'app-menu',
    templateUrl: './app.menu.component.html',
    styleUrls: ['./app.menu.styles.scss'],
})
export class AppMenuComponent implements OnInit {
    model: MenuItem[] = [];
    currentRoute: any = null;

    constructor(
        public layoutService: LayoutService,
        private menuService: MenuService,
        private systemResourceIdService: SystemResourceService,
        private securitycontextService: SecurityContextService,
        private permissionService: PermissionService,
        private sseService: SseService

    ) {

    }

    readonly development = !environment.production;

    ngOnInit() {
        if (this.development) {
            this.model = [{ label: 'پیش‌نمایش ساختار سامانه', routerLink: ['/development/catalog'] }, ...developmentNavigation(false)];
            return;
        }
        this.getRoutes();
        this.securitycontextService.decodeJwtToken();
        // this.sseService.getAllSystemNotifications();
        // this.sseService.getSystemNotifications();

    }

    isChildrenPropertyExist(o: MenuItemRes) {
        return Object.keys(o).findIndex((key) => key === 'children') > -1;
    }

    mapDataToPrimeMenuItemModel(menuData: MenuItemRes[]) {
        const flatChildren = (children: MenuItemRes[]) => {
            const res = [];

            for (let index = 0; index < children?.length; index++) {
                const item = children[index];
                const flattedData = {
                    label: item.title,
                    icon: 'pi ' + item.icon,
                    items: this.isChildrenPropertyExist(item) ? flatChildren(item.children) : null,
                    resourceCode: item.resourceCode,
                    resourceId: item.resourceId,
                };
                if (!flattedData.items) {
                    flattedData['routerLink'] = item.link;
                }
                flattedData['command'] = () => {
                    this.systemResourceIdService.setSelectedResourceDetails({
                        resourceId: item.resourceId,
                        link: item.link,
                    });
                };
                res.push(flattedData);
            }
            this.systemResourceIdService.setSystemResources(res)
            return res;
        };

        return flatChildren(menuData);


    }

    getRoutes() {
        this.menuService.getCurrentMenu().subscribe((menus: any) => {
            if (menus === null) {
                this.menuService.getMenu().pipe(
                    map((res: any) => res?.data?.data)
                ).subscribe((res: any) => {                    
                    this.menuService.setCurrentMenu(res)
                })
            }
            if (menus) {
                const convertedData = this.mapDataToPrimeMenuItemModel(menus);
                this.permissionService.permissionsRoutes = flat({ children: menus });
                this.model = [
                        {
                            label: 'صفحه اصلی',
                            icon: 'pi pi-fw pi-home',
                            routerLink: ['/dashboard'],
                        },
                        {
                            label: 'ارزیابی صلاحیت',
                            icon: 'pi pi-fw pi-check-circle',
                            routerLink: ['/eligibility'],
                        },
                        {
                            label: 'ماشین‌حساب تسهیلات',
                            icon: 'pi pi-fw pi-calculator',
                            routerLink: ['/loan-calculator'],
                        },
                        ...convertedData,
                        { label: 'آزمودن فرمول ثبت‌شده', icon: 'pi pi-fw pi-calculator', routerLink: ['/formula-evaluator'] },
                        { label: 'توقف موردی اقساط', icon: 'pi pi-fw pi-pause', routerLink: ['/installment-suspensions'] },
                        { label: 'گزارش اقساط', icon: 'pi pi-fw pi-chart-bar', routerLink: ['/loan-reports'] },
                        { label: 'تنظیمات سامانه وام', icon: 'pi pi-fw pi-cog', routerLink: ['/loan-settings'] },
                    ];
            }
        })
    }
}

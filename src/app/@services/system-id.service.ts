import { MenuItemRes } from '@/@interfaces/system-interfaces/MenuItem.interface';
import { Location } from '@angular/common';
import { Injectable } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { BehaviorSubject } from 'rxjs';

interface ResourceDetailType extends Partial<MenuItemRes> {}
interface ResourceMenuItem extends MenuItem {
    resourceId?: number | null;
    resourceCode?: string | null;
    items?: ResourceMenuItem[];
}

@Injectable({ providedIn: 'root' })
export class SystemResourceService {
    private systemResources: ResourceMenuItem[] = [];
    private selectedResourceDetails?: ResourceDetailType;
    resourceSame = new BehaviorSubject<boolean | null>(null);

    constructor(private readonly location: Location) {}

    private flatten(items = this.systemResources): ResourceMenuItem[] {
        return items.flatMap(item => [item, ...this.flatten(item.items ?? [])]);
    }

    private currentResource(): ResourceMenuItem | undefined {
        const path = this.location.path().split(/[?#]/)[0].replace(/\/$/, '') || '/';
        return this.flatten().filter(item => {
            const link = item.routerLink;
            return typeof link === 'string' && (path === link || (link !== '/' && path.startsWith(link + '/')));
        }).sort((a, b) => b.routerLink.length - a.routerLink.length)[0];
    }

    setSystemResources(resources: ResourceMenuItem[]): void {
        this.systemResources = resources;
        this.selectedResourceDetails = undefined;
        this.resourceSame.next(null);
    }

    setSelectedResourceDetails(resource: ResourceDetailType): void {
        this.selectedResourceDetails = resource;
    }

    isResourceSame(systemResourceId: number): boolean {
        const selected = this.getSelectedResourceDetails();
        const same = selected?.resourceId != null && selected.resourceId === systemResourceId;
        this.resourceSame.next(same);
        return same;
    }

    getSelectedResourceDetails(): ResourceDetailType | undefined {
        const item = this.currentResource();
        this.selectedResourceDetails = item
            ? { resourceId: item['resourceId'], resourceCode: item['resourceCode'], link: item.routerLink }
            : undefined;
        return this.selectedResourceDetails;
    }

    findResourceIdLink(resourceId: number): string | undefined {
        if (resourceId == null) return undefined;
        return this.flatten().find(item => item['resourceId'] === resourceId && typeof item.routerLink === 'string')?.routerLink;
    }
}

import { MenuItemRes } from '@/@interfaces/system-interfaces/MenuItem.interface';
import { Location } from '@angular/common';
import { Injectable } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { BehaviorSubject } from 'rxjs';

interface ResourceDetailType extends Partial<MenuItemRes> {}

@Injectable({
    providedIn: 'root',
})
export class SystemResourceService {
    private systemResources: MenuItem[];
    private selectedResourceDetails: ResourceDetailType;
    resourceSame: BehaviorSubject<any> = new BehaviorSubject(null)

    constructor(private readonly location: Location) {}

    private isResourceSelected() {
        return Boolean(this.selectedResourceDetails);
    }

    private findSelectedResourceDetail() {
        let resourceFounded;
        const resourcePath = this.location.path().split('/').slice(0, 3).join('/');
        this.systemResources.forEach((resource) => {
            if (resource.items) {
                resource.items.forEach((res) => {
                    if (res.routerLink === resourcePath) resourceFounded = res;
                });
            } else {
                if (resource.routerLink === resourcePath) resourceFounded = resource;
            }
        });

        if (resourceFounded) {
            this.setSelectedResourceDetails({
                resourceId: resourceFounded.resourceId,
                link: resourceFounded.routerLink,
            });
            this.getSelectedResourceDetails();
        }
    }

    setSystemResources(resources: MenuItemRes[]) {
        this.systemResources = resources;
    }

    setSelectedResourceDetails(resource: ResourceDetailType) {
        this.selectedResourceDetails = resource;
    }

    isResourceSame(systemResourceId: number): boolean {
        if (!this.selectedResourceDetails) return false;
        this.resourceSame.next(this.selectedResourceDetails.resourceId === systemResourceId)
        return this.selectedResourceDetails.resourceId === systemResourceId;
    }

    getSelectedResourceDetails() {
        if (!this.isResourceSelected()) {
            this.findSelectedResourceDetail();
        }
        return this.selectedResourceDetails;
    }

    findResourceIdLink(resourceId: number) {
        let resourceFounded;

        this.systemResources?.forEach((resource: any) => {
            if (resource.items) {
                resource.items.forEach((res) => {
                    if (res.resourceId === resourceId) resourceFounded = res;
                });
            } else {
                if (resource.resourceId === resourceId) resourceFounded = resource;
            }
        });

        if (resourceFounded) return resourceFounded.routerLink;
    }
}

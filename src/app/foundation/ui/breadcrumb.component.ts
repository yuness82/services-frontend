import { Component, OnDestroy } from '@angular/core';
import { Router, NavigationEnd, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { Subscription, filter } from 'rxjs';
import { SystemResourceService } from '@/@services/system-id.service';

const labels: Record<string, string> = {
    dashboard: 'داشبورد',
    applications: 'درخواست‌های وام',
    configuration: 'مدیریت و پیکربندی',
    collateral: 'ملک و وثیقه',
    evidence: 'مدارک و استعلام‌ها',
    readiness: 'احراز شرایط و آمادگی',
    'loan-policies': 'قانون وام',
    'formula-definitions': 'تعریف فرمول‌ها',
    'review-cases': 'بازبینی تخصصی',
    'loan-groups': 'گروه‌های وام',
    'loan-types': 'انواع وام',
    'debt-codes': 'کد بدهی',
    drafts: 'پیش‌نویس‌ها',
    'new-draft': 'پیش‌نویس جدید',
    'basic-info': 'مدیریت اطلاعات پایه',
    'base-info': 'تعریف اطلاعات پایه',
    'base-item': 'مقادیر اطلاعات پایه',
};

@Component({
    selector: 'loan-breadcrumb',
    standalone: true,
    imports: [CommonModule, RouterModule, BreadcrumbModule],
    template: `<p-breadcrumb [home]="home" [model]="items" aria-label="مسیر صفحه"></p-breadcrumb>`,
})
export class BreadcrumbComponent implements OnDestroy {
    home: MenuItem = { icon: 'pi pi-home', routerLink: '/dashboard' };
    items: MenuItem[] = [];
    private readonly subscriptions = new Subscription();

    constructor(
        private router: Router,
        private systemResourceService: SystemResourceService,
    ) {
        this.update();
        this.subscriptions.add(
            router.events
                .pipe(filter((e) => e instanceof NavigationEnd))
                .subscribe(() => this.update()),
        );
        this.subscriptions.add(
            this.systemResourceService.resources$.subscribe(() => this.update()),
        );
    }

    private update(): void {
        const trail = this.systemResourceService.getBreadcrumbTrail(this.router.url);
        if (trail.length > 0) {
            this.items = trail.map((item, idx) =>
                idx === trail.length - 1 ? { label: item.label } : item,
            );
            return;
        }

        const path = (this.router.url || '/').split(/[?#]/)[0].replace(/\/$/, '') || '/';
        if (path === '/' || path === '/dashboard') {
            this.items = [{ label: 'داشبورد' }];
            return;
        }

        this.items = path
            .split('/')
            .filter((x) => labels[x])
            .map((x) => ({ label: labels[x] }));
    }

    ngOnDestroy(): void {
        this.subscriptions.unsubscribe();
    }
}

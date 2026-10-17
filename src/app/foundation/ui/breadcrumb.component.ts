import { Component, OnDestroy } from '@angular/core';
import { Router, NavigationEnd, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription, filter } from 'rxjs';
const labels: Record<string, string> = {
    applications: 'درخواست‌های وام',
    configuration: 'مدیریت و پیکربندی',
    collateral: 'ملک و وثیقه',
    evidence: 'مدارک و استعلام‌ها',
    readiness: 'احراز شرایط و آمادگی',
    'loan-policies': 'نسخه‌های قوانین',
    'formula-definitions': 'تعریف فرمول‌ها',
    'review-cases': 'بازبینی تخصصی',
    'loan-groups': 'گروه‌های وام',
    'loan-types': 'انواع وام',
    drafts: 'پیش‌نویس‌ها',
    'new-draft': 'پیش‌نویس جدید',
};
@Component({
    selector: 'loan-breadcrumb',
    standalone: true,
    imports: [CommonModule, RouterModule],
    template: `<nav class="breadcrumb" aria-label="مسیر صفحه">
        <a routerLink="/dashboard">خانه</a
        ><ng-container *ngFor="let label of parts; let last = last"
            ><span aria-hidden="true">/</span
            ><span [attr.aria-current]="last ? 'page' : null">{{ label }}</span></ng-container
        >
    </nav>`,
})
export class BreadcrumbComponent implements OnDestroy {
    parts: string[] = [];
    private subscription: Subscription;
    constructor(private router: Router) {
        this.update();
        this.subscription = router.events
            .pipe(filter((e) => e instanceof NavigationEnd))
            .subscribe(() => this.update());
    }
    private update() {
        this.parts = this.router.url
            .split('?')[0]
            .split('/')
            .filter((x) => labels[x])
            .map((x) => labels[x]);
    }
    ngOnDestroy() {
        this.subscription.unsubscribe();
    }
}

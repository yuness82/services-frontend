import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { BehaviorSubject, Observable, catchError, combineLatest, map, of, startWith } from 'rxjs';
import { SkeletonModule } from 'primeng/skeleton';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { MenuService } from '../../layout/menu/app.menu.service';
import { centralLinks, NavigationLink } from '../../foundation/ui/authorized-navigation';
import { CatalogClient } from '../loan-catalog/catalog.client';
import { PolicyClient } from '../loan-policies/policy.client';
import { JourneyClient } from '../application-journey/journey.client';

interface Summary {
    path: string;
    title: string;
    icon: string;
    workflow?: boolean;
    read: () => Observable<{ items: object[]; hasMore: boolean }>;
}

@Component({
    selector: 'aja-dashboard',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule, ReferenceUiModule, SkeletonModule],
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent {
    private readonly menu = inject(MenuService);
    private readonly catalog = inject(CatalogClient);
    private readonly policies = inject(PolicyClient);
    private readonly journeys = inject(JourneyClient);
    private readonly refresh = new BehaviorSubject(0);
    private readonly number = new Intl.NumberFormat('fa-IR');
    readonly today = new Intl.DateTimeFormat('fa-IR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date());
    query = '';
    private readonly summaries: Summary[] = [
        {
            path: '/loan/configuration/loan-groups',
            title: 'گروه‌های وام',
            icon: 'pi-sitemap',
            read: () => this.catalog.list('groups', { limit: '100' }),
        },
        {
            path: '/loan/configuration/loan-types',
            title: 'انواع وام',
            icon: 'pi-th-large',
            read: () => this.catalog.list('types', { limit: '100' }),
        },
        {
            path: '/loan/configuration/loan-policies',
            title: 'نسخه‌های سیاست',
            icon: 'pi-book',
            read: () => this.policies.list('', 0),
        },
        {
            path: '/loan/applications',
            title: 'درخواست‌های من',
            icon: 'pi-inbox',
            workflow: true,
            read: () => this.journeys.list('applicant', 0),
        },
        {
            path: '/loan/applications/manager',
            title: 'کارتابل مدیر',
            icon: 'pi-briefcase',
            workflow: true,
            read: () => this.journeys.list('manager', 0),
        },
    ];
    readonly view$ = combineLatest([this.menu.getCurrentMenu(), this.refresh]).pipe(
        map(([nodes]) => {
            const links = centralLinks(nodes).filter(
                (link) => link.path !== '/dashboard' && link.path !== '/',
            );
            const cards = this.summaries
                .filter((s) => links.some((link) => link.path === s.path))
                .map((s) => ({
                    ...s,
                    value$: s.read().pipe(
                        map((page) => ({
                            value: this.number.format(page.items.length) + (page.hasMore ? '+' : ''),
                            states: s.workflow ? this.statusCounts(page.items) : [],
                            error: '',
                        })),
                        catchError((e) =>
                            of({
                                value: '',
                                states: [],
                                error: e.status === 403 ? 'مجوز مشاهده ندارید' : 'دریافت آمار ناموفق بود',
                            }),
                        ),
                        startWith({ value: '', states: [], error: '' }),
                    ),
                }));
            return { links, cards, menuReady: Array.isArray(nodes) };
        }),
    );
    private statusCounts(items: object[]) {
        const labels: Record<string, string> = {
            DRAFT: 'پیش‌نویس',
            INVITED: 'دارای دعوت‌نامه',
            ACCEPTED: 'در حال تکمیل',
            APPLICANT_REJECTED: 'رد متقاضی',
            PRE_SUBMISSION_REVIEW: 'بازبینی پیش از ارسال',
            CORRECTION_REQUIRED: 'نیازمند اصلاح',
            TECHNICALLY_CONFIRMED: 'تأیید فنی',
        };
        const counts = new Map<string, number>();
        for (const item of items) {
            if (!('state' in item) || typeof item.state !== 'string') continue;
            const label = labels[item.state] ?? item.state;
            counts.set(label, (counts.get(label) ?? 0) + 1);
        }
        return Array.from(counts, ([title, count]) => ({ title, count: this.number.format(count) }));
    }
    matching(links: NavigationLink[]) {
        const normalized = (s: string) =>
            s
                .replace(/ي/g, 'ی')
                .replace(/ك/g, 'ک')
                .replace(/\u200c/g, ' ')
                .trim();
        return links.filter((link) => normalized(link.title).includes(normalized(this.query)));
    }
    reload() {
        this.refresh.next(this.refresh.value + 1);
    }
}

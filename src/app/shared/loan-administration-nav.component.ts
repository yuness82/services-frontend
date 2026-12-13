import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { map } from 'rxjs';
import { MenuService } from '../layout/menu/app.menu.service';
import { centralLinks } from '../foundation/ui/authorized-navigation';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'loan-administration-nav',
    standalone: true,
    imports: [CommonModule, RouterModule],
    template: `<nav *ngIf="visible$ | async as links" [hidden]="!links.length" aria-label="تنظیمات وام">
        <a
            *ngFor="let item of links"
            [routerLink]="item.path"
            routerLinkActive="active"
            ariaCurrentWhenActive="page"
        >
            <i [class]="'pi ' + item.icon" aria-hidden="true"></i>{{ item.title }}
        </a>
    </nav>`,
    styles: [
        `
            nav {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 0.35rem;
                border-bottom: 1px solid var(--surface-border);
                padding-bottom: 0.75rem;
                margin-bottom: 1rem;
            }
            a {
                display: inline-flex;
                align-items: center;
                gap: 0.5rem;
                color: var(--text-color-secondary);
                padding: 0.6rem 0.85rem;
                border-radius: 0.65rem;
            }
            a:hover,
            a:focus-visible {
                background: var(--surface-hover);
                color: var(--text-color);
            }
            a.active {
                background: var(--highlight-bg);
                color: var(--highlight-text-color);
                font-weight: 700;
            }
            @media (max-width: 640px) {
                nav {
                    flex-wrap: nowrap;
                    overflow-x: auto;
                }
                a {
                    white-space: nowrap;
                }
            }
        `,
    ],
})
export class LoanAdministrationNavComponent {
    private readonly items = [
        { title: 'گردش‌کار سازمانی', path: '/loan/configuration/workflow-templates', icon: 'pi-share-alt' },
        { title: 'پست‌های سازمان', path: '/loan/configuration/workflow-posts', icon: 'pi-sitemap' },
        { title: 'گروه‌ها', path: '/loan/configuration/loan-groups', icon: 'pi-sitemap' },
        { title: 'انواع وام', path: '/loan/configuration/loan-types', icon: 'pi-th-large' },
        { title: 'کدهای بدهی', path: '/loan/configuration/debt-codes', icon: 'pi-bookmark' },
        { title: 'سیاست‌ها', path: '/loan/configuration/loan-policies', icon: 'pi-book' },
        { title: 'فرمول‌ها', path: '/loan/configuration/formula-definitions', icon: 'pi-calculator' },
        { title: 'بررسی فنی', path: '/loan/configuration/review-cases', icon: 'pi-check-square' },
    ];

    readonly visible$ = inject(MenuService).getCurrentMenu().pipe(
        map(menu => {
            const paths = new Set(centralLinks(menu).map(link => link.path));
            return this.items.filter(item => paths.has(item.path) ||
                (item.path === '/loan/configuration/debt-codes' && paths.has('/loan/configuration/loan-types')));
        }),
    );
}

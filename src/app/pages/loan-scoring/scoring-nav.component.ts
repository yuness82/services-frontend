import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterModule } from '@angular/router';

export interface ScoringNavItem {
    key: string;
    label: string;
    icon: string;
    route: string[];
    group: 'scoring' | 'selection';
    isLocalTab?: boolean;
}

export const LOAN_SCORING_NAV_ITEMS: ScoringNavItem[] = [
    { key: 'dashboard', label: 'داشبورد', icon: 'pi pi-th-large', route: ['/loan/configuration/scoring', 'dashboard'], group: 'scoring', isLocalTab: true },
    { key: 'templates', label: 'الگوهای امتیازبندی', icon: 'pi pi-clone', route: ['/loan/configuration/scoring', 'templates'], group: 'scoring', isLocalTab: true },
    { key: 'parameters', label: 'شاخص‌ها و وزن‌دهی', icon: 'pi pi-sliders-h', route: ['/loan/configuration/scoring', 'parameters'], group: 'scoring', isLocalTab: true },
    { key: 'rules', label: 'قواعد و احراز صلاحیت', icon: 'pi pi-shield', route: ['/loan/configuration/scoring', 'rules'], group: 'scoring', isLocalTab: true },
    { key: 'periods', label: 'دوره‌های امتیازبندی', icon: 'pi pi-calendar', route: ['/loan/configuration/scoring', 'periods'], group: 'scoring', isLocalTab: true },
    { key: 'executions', label: 'اجرای امتیازبندی', icon: 'pi pi-calculator', route: ['/loan/configuration/scoring', 'executions'], group: 'scoring', isLocalTab: true },
    { key: 'results', label: 'نتایج متقاضیان', icon: 'pi pi-list', route: ['/loan/configuration/scoring', 'results'], group: 'scoring', isLocalTab: true },
    { key: 'approvals', label: 'تأیید و اصلاحات', icon: 'pi pi-check-square', route: ['/loan/configuration/scoring', 'approvals'], group: 'scoring', isLocalTab: true },
    { key: 'budget-central', label: 'داشبورد مرکزی انتخاب بودجه‌محور', icon: 'pi pi-building', route: ['/loan/budget-selection', 'central'], group: 'selection' },
    { key: 'budget-unit', label: 'داشبورد انتخاب بودجه‌محور واحد', icon: 'pi pi-sitemap', route: ['/loan/budget-selection', 'unit'], group: 'selection' },
    { key: 'budget-run', label: 'اجرای چرخه انتخاب بودجه‌محور', icon: 'pi pi-play', route: ['/loan/budget-selection', 'run'], group: 'selection' },
    { key: 'reports', label: 'گزارش‌ها', icon: 'pi pi-chart-bar', route: ['/loan/configuration/scoring', 'reports'], group: 'scoring', isLocalTab: true },
];

@Component({
    selector: 'loan-scoring-nav',
    standalone: true,
    imports: [CommonModule, RouterModule],
    template: `
        <nav class="sn-nav no-print" dir="rtl" aria-label="منوی اصلی امتیازبندی">
            <div class="sn-track">
                <ng-container *ngFor="let item of beforeSelection; trackBy: trackByKey">
                    <a
                        class="sn-item"
                        [class.is-active]="activeKey === item.key"
                        [routerLink]="item.route"
                        routerLinkActive="is-active"
                        [routerLinkActiveOptions]="{ exact: true }"
                        (click)="onItemClick($event, item)"
                    >
                        <span class="sn-icon" aria-hidden="true"><i [class]="item.icon"></i></span>
                        <span class="sn-label">{{ item.label }}</span>
                    </a>
                </ng-container>

                <div class="sn-group" role="group" aria-label="انتخاب بودجه‌محور">
                    <a
                        *ngFor="let item of selectionItems; trackBy: trackByKey"
                        class="sn-item sn-item--selection"
                        [class.is-active]="activeKey === item.key"
                        [routerLink]="item.route"
                        routerLinkActive="is-active"
                        [routerLinkActiveOptions]="{ exact: true }"
                        (click)="onItemClick($event, item)"
                    >
                        <span class="sn-icon" aria-hidden="true"><i [class]="item.icon"></i></span>
                        <span class="sn-label">{{ item.label }}</span>
                    </a>
                </div>

                <ng-container *ngFor="let item of afterSelection; trackBy: trackByKey">
                    <a
                        class="sn-item"
                        [class.is-active]="activeKey === item.key"
                        [routerLink]="item.route"
                        routerLinkActive="is-active"
                        [routerLinkActiveOptions]="{ exact: true }"
                        (click)="onItemClick($event, item)"
                    >
                        <span class="sn-icon" aria-hidden="true"><i [class]="item.icon"></i></span>
                        <span class="sn-label">{{ item.label }}</span>
                    </a>
                </ng-container>
            </div>
        </nav>
    `,
    styleUrls: ['./scoring-nav.component.scss'],
})
export class ScoringNavComponent {
    @Input() activeKey = '';
    @Input() handleLocalTabs = false;
    @Output() tabSelected = new EventEmitter<string>();

    readonly beforeSelection = LOAN_SCORING_NAV_ITEMS.slice(0, 8);
    readonly selectionItems = LOAN_SCORING_NAV_ITEMS.slice(8, 11);
    readonly afterSelection = LOAN_SCORING_NAV_ITEMS.slice(11);

    trackByKey(_index: number, item: ScoringNavItem): string {
        return item.key;
    }

    onItemClick(event: MouseEvent, item: ScoringNavItem): void {
        if (this.handleLocalTabs && item.isLocalTab) {
            event.preventDefault();
            this.tabSelected.emit(item.key);
        }
    }
}

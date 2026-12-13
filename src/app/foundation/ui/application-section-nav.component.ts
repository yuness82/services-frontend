import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterModule } from '@angular/router';
import { JourneyView } from '../../pages/application-journey/journey.client';
@Component({
    selector: 'loan-application-section-nav',
    standalone: true,
    imports: [CommonModule, RouterModule],
    template: ` <nav *ngIf="application as a" class="journey-tabs" aria-label="ادامه همین پرونده">
        <a routerLink="/loan/applications" [queryParams]="{ application: a.id, section: 'overview' }"
            >نمای کلی پرونده</a
        >
        <a routerLink="/loan/applications" [queryParams]="{ application: a.id, section: 'guarantors' }">ضامنین</a>
        <a routerLink="/loan/applications" [queryParams]="{ application: a.id, section: 'manager' }">بررسی مدیر</a>
        <a routerLink="/loan/applications/evidence" [queryParams]="{ application: a.id, section: 'documents' }"
            >مدارک</a
        >
        <a routerLink="/loan/applications/evidence" [queryParams]="{ application: a.id, section: 'inquiries' }"
            >استعلام‌ها</a
        >
        <a routerLink="/loan/applications/readiness" [queryParams]="{ application: a.id }">احراز شرایط</a>
    </nav>`,
    styleUrls: ['./application-workspace.scss'],
})
export class ApplicationSectionNavComponent {
    @Input() application: JourneyView | null = null;
}

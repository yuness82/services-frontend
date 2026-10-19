import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { JourneyClient, JourneyView } from '../application-journey/journey.client';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { MenuService } from '../../layout/menu/app.menu.service';
import { centralLinks, NavigationLink } from '../../foundation/ui/authorized-navigation';
import { environment } from '../../../environments/environment';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'aja-dashboard',
    standalone: true,
    imports: [CommonModule, RouterModule, HttpClientModule, PageFrameComponent],
    templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit, OnDestroy {
    nextSection(item: JourneyView) {
        if (item.state === 'INVITED') return { id: 'terms', label: 'بررسی دعوت‌نامه و اعلام نظر' };
        const blockers: string[] = item.readiness?.transitionBlockers ?? [];
        if (blockers.includes('GUARANTOR_ACCEPTANCE_INCOMPLETE'))
            return { id: 'guarantors', label: 'پیگیری ضامن؛ تصمیم مستقل لازم است' };
        if (blockers.includes('MANAGER_REVIEW_INCOMPLETE_OR_STALE'))
            return { id: 'manager', label: 'پیگیری بررسی مدیر' };
        if (item.state === 'CORRECTION_REQUIRED') return { id: 'terms', label: 'بررسی دلیل اصلاح و شرایط' };
        return { id: 'overview', label: 'مرور پرونده و پیش‌نیازها' };
    }
    loanTypeTitles: Record<string, string> = {};
    navigationTitle = 'خدمات منوی مرکزی';
    readonly development = !environment.production;
    canNavigate(path: string) {
        return this.development || this.links.some((link) => link.path === path);
    }
    items: JourneyView[] = [];
    links: NavigationLink[] = [];
    loading = false;
    error = '';
    hasMore = false;
    private subscriptions = new Subscription();
    constructor(
        private client: JourneyClient,
        private menu: MenuService,
    ) {}
    ngOnInit() {
        this.subscriptions.add(this.menu.getCurrentMenu().subscribe((nodes) => (this.links = centralLinks(nodes))));
        this.load();
    }
    load() {
        this.loading = true;
        this.error = '';
        this.items = [];
        this.subscriptions.add(
            this.client.list('applicant', 0).subscribe({
                next: (r) => {
                    this.items = r.items;
                    this.hasMore = r.hasMore;
                    this.loading = false;
                },
                error: () => {
                    this.loading = false;
                    this.error =
                        'اطلاعات کارتابل قابل دریافت نیست. اتصال و دسترسی تأییدشده لازم است؛ آمار جایگزین نمایش داده نمی‌شود.';
                },
            }),
        );
    }
    get corrections() {
        return this.items.filter((x) => x.state === 'CORRECTION_REQUIRED').length;
    }
    get drafts() {
        return this.items.filter((x) => x.state === 'DRAFT').length;
    }
    stateLabel(s: string) {
        return (
            (
                {
                    DRAFT: 'پیش‌نویس',
                    INVITED: 'دعوت‌نامه موجود',
                    ACCEPTED: 'در حال تکمیل',
                    APPLICANT_REJECTED: 'رد متقاضی',
                    CORRECTION_REQUIRED: 'نیازمند اصلاح',
                    PRE_SUBMISSION_REVIEW: 'بازبینی پیش از ارسال',
                    TECHNICALLY_CONFIRMED: 'تأیید فنی؛ ارسال نشده',
                } as Record<string, string>
            )[s] ?? 'وضعیت ثبت‌شده: ' + s
        );
    }
    ngOnDestroy() {
        this.subscriptions.unsubscribe();
    }
}

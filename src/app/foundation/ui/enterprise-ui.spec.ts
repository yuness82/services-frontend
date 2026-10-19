import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { DashboardComponent } from '../../pages/dashboard/dashboard.component';
import { MenuService } from '../../layout/menu/app.menu.service';
import { centralLinks, navigationArea } from './authorized-navigation';
import { EnterpriseThemeService } from './enterprise-theme.service';
import { WorkflowProgressComponent } from './workflow-progress.component';
import { exactAmount, jalaliDateOnly } from './persian-presentation';
import { AppMenuComponent } from '../../layout/menu/app.menu.component';
import { environment } from '../../../environments/environment';
import { BehaviorSubject, EMPTY } from 'rxjs';

describe('Enterprise presentation boundaries', () => {
    it('keeps production navigation limited to central entries and clears stale entries', () => {
        const previous = environment.production;
        environment.production = true;
        const menus = new BehaviorSubject<any>([
            {
                title: 'Synthetic central entry',
                link: '/loan/applications',
                icon: 'pi-home',
                resourceCode: 'SYNTHETIC',
                resourceId: 1,
            },
        ]);
        try {
            const component = new AppMenuComponent(
                {} as any,
                { getCurrentMenu: () => menus, getMenu: () => EMPTY } as any,
                { setSystemResources: () => {} } as any,
                { decodeJwtToken: () => {} } as any,
                {} as any,
                {} as any,
            );
            component.ngOnInit();
            expect(component.model.length).toBe(1);
            expect(component.model[0].label).toBe('Synthetic central entry');
            menus.next(null);
            expect(component.model).toEqual([]);
        } finally {
            menus.complete();
            environment.production = previous;
        }
    });
    it('preserves exact digits beyond JavaScript safe integer and trailing precision', () =>
        expect(exactAmount('9007199254740993.0100')).toBe('9٬007٬199٬254٬740٬993٫0100'));
    it('does not infer numbers, exponent notation, missing money or a currency', () => {
        expect(exactAmount(123)).toContain('معتبر');
        expect(exactAmount('1e9')).toContain('معتبر');
        expect(exactAmount(null)).toContain('معتبر');
    });
    it('presents a Gregorian date-only as Jalali without a timezone shift', () => {
        expect(jalaliDateOnly('2024-03-20')).toBe('۱۴۰۳/۰۱/۰۱');
        expect(jalaliDateOnly('2024-02-30')).toContain('نامعتبر');
        expect(jalaliDateOnly('2024-03-20T23:00:00Z')).toContain('نامعتبر');
    });
    it('does not synthesize navigation grants and rejects remote or malformed links', () => {
        expect(centralLinks(null)).toEqual([]);
        expect(
            centralLinks([
                { title: 'remote', link: '//evil.example' },
                { title: 'injection', link: 'javascript:alert(1)' },
                { title: 'catalog', link: '/loan/configuration/loan-groups' },
            ]),
        ).toEqual([{ title: 'catalog', path: '/loan/configuration/loan-groups' }]);
        expect(navigationArea('/loan/applications/evidence')).toContain('تکمیل');
    });
    it('does not substitute an unregistered child or duplicate central links', () =>
        expect(
            centralLinks([
                {
                    children: [
                        { title: 'one', link: '/loan/applications' },
                        { title: 'two', link: '/loan/applications' },
                    ],
                },
            ]).length,
        ).toBe(1));
    it('toggles only visual preference and document direction', () => {
        const theme = TestBed.inject(EnterpriseThemeService);
        const before = theme.dark;
        theme.toggle();
        expect(document.documentElement.dataset['loanTheme']).toBe(before ? 'light' : 'dark');
        expect(document.documentElement.dir).toBe('rtl');
        theme.toggle();
    });
    it('shows a locked official step even when technical readiness is true', () => {
        const f = TestBed.createComponent(WorkflowProgressComponent);
        f.componentInstance.application = {
            state: 'TECHNICALLY_CONFIRMED',
            viewer: 'applicant',
            readiness: { technicalReady: true },
        } as any;
        f.detectChanges();
        expect(f.nativeElement.querySelector('.is-blocked').textContent).toContain('مسدود');
        expect(f.nativeElement.textContent).not.toContain('وام تصویب شده');
        f.destroy();
    });
});
describe('Authorized employee dashboard', () => {
    let http: HttpTestingController;
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [DashboardComponent, RouterTestingModule, HttpClientTestingModule],
            providers: [{ provide: MenuService, useValue: { getCurrentMenu: () => of(null) } }],
        }).compileComponents();
        http = TestBed.inject(HttpTestingController);
    });
    afterEach(() => http.verify());
    it('requires central navigation entries for production dashboard actions', () => {
        const previous = environment.production;
        environment.production = true;
        const f = TestBed.createComponent(DashboardComponent);
        try {
            f.detectChanges();
            http.expectOne((q) => q.url.endsWith('/application-journeys')).flush({ items: [], hasMore: false });
            f.detectChanges();
            expect(f.nativeElement.querySelector('a[href="/loan/applications/new-draft"]')).toBeNull();
            expect(f.componentInstance.canNavigate('/loan/applications')).toBeFalse();
            f.componentInstance.links = [
                { title: 'Synthetic central navigation', path: '/loan/applications/new-draft' },
            ];
            f.detectChanges();
            expect(f.nativeElement.querySelector('a[href="/loan/applications/new-draft"]')).toBeTruthy();
            http.expectNone((q) => q.method === 'POST');
        } finally {
            f.destroy();
            environment.production = previous;
        }
    });
    it('loads actual applicant API and limits metrics to the returned page', () => {
        const f = TestBed.createComponent(DashboardComponent);
        f.detectChanges();
        const r = http.expectOne((q) => q.url.endsWith('/application-journeys'));
        expect(r.request.params.get('view')).toBe('applicant');
        r.flush({
            items: [
                { id: 'one', state: 'DRAFT', revision: '1', loanTypeRef: 'synthetic-type' },
                { id: 'two', state: 'CORRECTION_REQUIRED', revision: '2', loanTypeRef: 'synthetic-type' },
            ],
            hasMore: true,
        });
        f.detectChanges();
        expect(f.componentInstance.drafts).toBe(1);
        expect(f.componentInstance.corrections).toBe(1);
        expect(f.nativeElement.querySelectorAll('.portal-application').length).toBe(2);
        expect(f.nativeElement.textContent).not.toContain('synthetic-type');
        expect(f.nativeElement.querySelector('a[href*="application=one"]')).toBeTruthy();
        f.destroy();
    });
    it('shows empty state after an authorized empty response', () => {
        const f = TestBed.createComponent(DashboardComponent);
        f.detectChanges();
        http.expectOne((q) => q.url.endsWith('/application-journeys')).flush({ items: [], hasMore: false });
        f.detectChanges();
        expect(f.nativeElement.querySelector('.empty-state')).toBeTruthy();
        expect(f.nativeElement.textContent).toContain('هنوز درخواستی');
        f.destroy();
    });
    it('does not display fake zero metrics after unavailable or denied evidence', () => {
        const f = TestBed.createComponent(DashboardComponent);
        f.detectChanges();
        http.expectOne((q) => q.url.endsWith('/application-journeys')).flush(
            {},
            { status: 403, statusText: 'Forbidden' },
        );
        f.detectChanges();
        expect(f.nativeElement.querySelector('.metric-grid')).toBeNull();
        expect(f.nativeElement.querySelector('[role=alert]')).toBeTruthy();
        expect(f.componentInstance.items).toEqual([]);
        f.destroy();
    });
});

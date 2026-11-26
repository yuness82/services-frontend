import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { BehaviorSubject } from 'rxjs';
import { DashboardComponent } from '../../pages/dashboard/dashboard.component';
import { MenuService } from '../../layout/menu/app.menu.service';
import { centralLinks, navigationArea } from './authorized-navigation';
import { EnterpriseThemeService } from './enterprise-theme.service';
import { WorkflowProgressComponent } from './workflow-progress.component';
import { exactAmount, jalaliDateOnly } from './persian-presentation';

describe('Enterprise presentation boundaries', () => {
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
describe('Menu-scoped loan dashboard', () => {
    let http: HttpTestingController;
    let menu: BehaviorSubject<Array<{title: string; link: string}> | null>;
    beforeEach(async () => {
        menu = new BehaviorSubject<Array<{title: string; link: string}> | null>(null);
        await TestBed.configureTestingModule({
            imports: [DashboardComponent, RouterTestingModule, HttpClientTestingModule],
            providers: [{provide: MenuService, useValue: {getCurrentMenu: () => menu.asObservable()}}],
        }).compileComponents();
        http = TestBed.inject(HttpTestingController);
    });
    afterEach(() => http.verify());

    it('restores actions from the central menu without requesting employee data', () => {
        const f = TestBed.createComponent(DashboardComponent);
        f.detectChanges();
        expect(f.nativeElement.querySelector('a')).toBeNull();
        menu.next([{title:'درخواست جدید', link:'/loan/applications/new-draft'}]);
        f.detectChanges();
        expect(f.nativeElement.querySelector('a[href="/loan/applications/new-draft"]')).toBeTruthy();
        http.expectNone(() => true);
    });

    it('labels incomplete totals and groups the states on the actual page', () => {
        menu.next([{title:'درخواست‌ها', link:'/loan/applications'}]);
        const f = TestBed.createComponent(DashboardComponent);
        f.detectChanges();
        const request = http.expectOne(q => q.url.endsWith('/application-journeys'));
        expect(request.request.params.get('view')).toBe('applicant');
        request.flush({items:[{state:'DRAFT'},{state:'CORRECTION_REQUIRED'}], hasMore:true});
        f.detectChanges();
        expect(f.nativeElement.querySelector('.metric strong').textContent).toBe('۲+');
        expect(f.nativeElement.textContent).toContain('نیازمند اصلاح');
    });

    it('distinguishes an empty result from a permission error on refresh', () => {
        menu.next([{title:'گروه‌ها', link:'/loan/configuration/loan-groups'}]);
        const f = TestBed.createComponent(DashboardComponent);
        f.detectChanges();
        const groups = () => http.expectOne(q => q.url.endsWith('/loan-catalog/groups'));
        groups().flush({items:[], hasMore:false});
        f.detectChanges();
        expect(f.nativeElement.querySelector('.metric strong').textContent).toBe('۰');
        f.componentInstance.reload();
        f.detectChanges();
        groups().flush({}, {status:403, statusText:'Forbidden'});
        f.detectChanges();
        expect(f.nativeElement.querySelector('.metric strong')).toBeNull();
        expect(f.nativeElement.querySelector('.metric [role=alert]')).toBeTruthy();
    });
});

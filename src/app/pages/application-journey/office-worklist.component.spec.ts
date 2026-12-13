import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject, throwError } from 'rxjs';
import { OfficeWorklistComponent } from './office-worklist.component';
import { PERSONNEL_PRESENTATION } from '../../foundation/ui/personnel-presentation';
import { By } from '@angular/platform-browser';
import { DynamicFilterComponent } from '../../components/dynamic-filter/dynamic-filter.component';
describe('Scoped loan-office worklist UX', () => {
    let fixture: any, c: OfficeWorklistComponent, http: HttpTestingController;
    const row: any = {
        id: 'PRIVATE_APPLICATION',
        state: 'ACCEPTED',
        loanTypeRef: 'PRIVATE_TYPE',
        readiness: { transitionBlockers: [] },
    };
    const profile = {
        employee: {
            personRef: 'PRIVATE_PERSON',
            fullName: 'کارمند ساختگی',
            regionRef: 'PRIVATE_REGION',
            regionTitle: 'منطقه نمونه',
            unitTitle: 'شعبه نمونه',
        },
        beneficiary: null,
    };
    async function mount(provider: any = of(profile)) {
        await TestBed.configureTestingModule({
            imports: [OfficeWorklistComponent, HttpClientTestingModule, RouterTestingModule],
            providers: [{ provide: PERSONNEL_PRESENTATION, useValue: { application: () => provider } }],
        }).compileComponents();
        fixture = TestBed.createComponent(OfficeWorklistComponent);
        c = fixture.componentInstance;
        http = TestBed.inject(HttpTestingController);
        c.items = [row];
        c.loanTypeTitles = { PRIVATE_TYPE: 'وام نمونه' };
        c.ngOnChanges();
        fixture.detectChanges();
    }
    const evidence = (
        body: any = {
            documents: [{ target: { required: true }, document: { state: 'MISSING', versions: [] } }],
            inquiries: [],
            blockers: [],
        },
    ) => http.expectOne((r) => r.url.endsWith('/application-evidence/PRIVATE_APPLICATION')).flush(body);
    afterEach(() => {
        fixture?.destroy();
        http?.verify({ ignoreCancelled: true });
    });
    it('shows trusted names, region, missing evidence and scoped deep links without primary technical codes', async () => {
        await mount();
        evidence();
        fixture.detectChanges();
        const text = fixture.nativeElement.textContent;
        expect(text).toContain('کارمند ساختگی');
        expect(text).toContain('منطقه نمونه');
        expect(text).toContain('نیازمند دریافت یا اصلاح: 1');
        expect(text).not.toContain('PRIVATE_');
        expect(text).toContain('جست‌وجوی کل پایگاه داده نیست');
        expect(fixture.nativeElement.querySelector('a').getAttribute('href')).toContain(
            'application=PRIVATE_APPLICATION',
        );
    });
    it('never turns unavailable HR or evidence into zero counts or eligibility', async () => {
        await mount(throwError(() => new Error('Unavailable')));
        http.expectOne((r) => r.url.endsWith('/application-evidence/PRIVATE_APPLICATION')).flush(
            {},
            { status: 503, statusText: 'Unavailable' },
        );
        fixture.detectChanges();
        expect(c.context[row.id].documentActions).toBeNull();
        expect(c.context[row.id].hr).toBe('unavailable');
        expect(fixture.nativeElement.textContent).toContain('کامل‌بودن فرض نمی‌شود');
    });
    it('filters and sorts the received page locally without inventing server search parameters', async () => {
        await mount();
        evidence();
        c.search = 'نام دیگر';
        expect(c.visibleItems.length).toBe(0);
        c.search = 'کارمند';
        expect(c.visibleItems.length).toBe(1);
        c.stateFilter = 'INVITED';
        expect(c.visibleItems.length).toBe(0);
        c.clearFilters();
        c.sortBy = 'name';
        expect(c.visibleItems[0]).toEqual(row);
        http.expectNone((r) => r.url.includes('search='));
    });
    it('shares reactive filters without sending invented search or HR queries', async () => {
        await mount(); evidence(); fixture.detectChanges();
        const filter = fixture.debugElement.query(By.directive(DynamicFilterComponent)).componentInstance as DynamicFilterComponent;
        filter.form.patchValue({state:'INVITED'});
        expect(c.visibleItems.length).toBe(0);
        filter.onClickReset();
        expect(c.visibleItems.length).toBe(1);
        expect(c.sortBy).toBe('received');
        http.expectNone(r=>r.url.includes('search='));
    });
    it('clears old page context and cancels late personnel responses', async () => {
        const late = new Subject<any>();
        await mount(late);
        const old = http.expectOne((r) => r.url.endsWith('/application-evidence/PRIVATE_APPLICATION'));
        c.items = [];
        c.ngOnChanges();
        late.next(profile);
        fixture.detectChanges();
        expect(old.cancelled).toBeTrue();
        expect(c.context[row.id]).toBeUndefined();
        expect(fixture.nativeElement.textContent).not.toContain('کارمند ساختگی');
    });
    it('distinguishes received but unreviewed required documents and unknown inquiries', async () => {
        await mount();
        evidence({
            documents: [{ target: { required: true }, document: { versions: [{ state: 'RECEIVED' }] } }],
            inquiries: [{ state: 'UNKNOWN' }],
            blockers: ['CONFIGURATION_UNAVAILABLE'],
        });
        expect(c.context[row.id].documentActions).toBe(0);
        expect(c.context[row.id].documentReview).toBe(1);
        expect(c.context[row.id].inquiryPending).toBe(1);
        expect(c.context[row.id].configurationBlocked).toBeTrue();
        expect(c.action(row).label).toContain('کارشناس');
    });
});

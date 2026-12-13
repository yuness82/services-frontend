import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { EmployeeProfileComponent } from './employee-profile.component';
import { ApplicationPeople, PERSONNEL_PRESENTATION } from './personnel-presentation';
import { JourneyComponent } from '../../pages/application-journey/journey.component';
const people: ApplicationPeople = {
    employee: {
        personRef: 'PRIVATE_EMPLOYEE_REF',
        fullName: 'کارمند ساختگی',
        regionRef: 'DEMO-NORTH',
        unitTitle: 'شعبه نمونه',
        employmentStatus: 'EMPLOYED',
    },
    beneficiary: null,
    manager: { personRef: 'PRIVATE_MANAGER_REF', fullName: 'مدیر ساختگی' },
    guarantors: { PRIVATE_GUARANTOR_REF: 'ضامن ساختگی' },
    synthetic: true,
};
describe('Human readable personnel context', () => {
    it('shows authorized names and context without primary technical identifiers', async () => {
        await TestBed.configureTestingModule({ imports: [EmployeeProfileComponent] }).compileComponents();
        const f = TestBed.createComponent(EmployeeProfileComponent);
        f.componentInstance.people = people;
        f.detectChanges();
        const text = f.nativeElement.textContent;
        expect(text).toContain('کارمند ساختگی');
        expect(text).toContain('شعبه نمونه');
        expect(text).toContain('مدیر ساختگی');
        expect(text).not.toContain('PRIVATE_');
        f.destroy();
    });
    it('preserves a separate beneficiary display without pension calculations', async () => {
        await TestBed.configureTestingModule({ imports: [EmployeeProfileComponent] }).compileComponents();
        const f = TestBed.createComponent(EmployeeProfileComponent);
        f.componentInstance.people = {
            ...people,
            beneficiary: {
                ...people.employee,
                personRef: 'DEPENDENT',
                fullName: 'ذی‌نفع ساختگی',
                employmentStatus: 'BENEFICIARY',
            },
        };
        f.detectChanges();
        expect(f.nativeElement.textContent).toContain('ذی‌نفع این درخواست: ذی‌نفع ساختگی');
        expect(f.nativeElement.textContent).toContain('مستقل');
        f.destroy();
    });
});
describe('Personnel-aware application workflow', () => {
    let http: HttpTestingController;
    const id = '11111111-1111-4111-8111-111111111111',
        row = {
            id,
            revision: '19',
            materialRevision: '18',
            state: 'ACCEPTED',
            loanTypeRef: 'PRIVATE_TYPE_REF',
            viewer: 'applicant',
            guarantors: [{ id: 'relationship', personRef: 'PRIVATE_GUARANTOR_REF', state: 'PROPOSED' }],
            guaranteeRequests: [],
            terms: {},
            officialApplicationNumber: null,
            financialObligation: false,
        };
    async function setup(unavailable = false) {
        await TestBed.configureTestingModule({
            imports: [JourneyComponent, HttpClientTestingModule, RouterTestingModule],
            providers: [
                {
                    provide: PERSONNEL_PRESENTATION,
                    useValue: {
                        application: () => (unavailable ? throwError(() => new Error('HR offline')) : of(people)),
                        candidates: () =>
                            of([{ reference: 'PRIVATE_GUARANTOR_REF', label: 'ضامن ساختگی', unit: 'شعبه نمونه' }]),
                        own: () => of(people),
                    },
                },
            ],
        }).compileComponents();
        http = TestBed.inject(HttpTestingController);
        const f = TestBed.createComponent(JourneyComponent);
        f.detectChanges();
        http.expectOne((r) => r.url.endsWith('/application-journeys')).flush({ items: [row], hasMore: false });
        f.componentInstance.open(id);
        http.expectOne((r) => r.url.endsWith('/' + id)).flush(row);
        http.expectOne((r) => r.url.endsWith('/history')).flush([]);
        http.expectOne((r) => r.url.endsWith('/notifications')).flush([]);
        f.componentInstance.step = 'guarantors';
        f.detectChanges();
        return f;
    }
    afterEach(() => http?.verify());
    it('uses named guarantor options while retaining exact server reference in the command', async () => {
        const f = await setup();
        f.nativeElement.querySelector('#journey-guarantor').closest('.p-dropdown')
            .querySelector('.p-dropdown-trigger').click();
        f.detectChanges(); await f.whenStable(); f.detectChanges();
        const option = [...f.nativeElement.querySelectorAll('.p-dropdown-item')]
            .find((item:any)=>item.textContent.includes('ضامن ساختگی')) as HTMLElement;
        expect(option).toBeTruthy(); option.click(); f.detectChanges(); await f.whenStable();
        expect(f.nativeElement.textContent).not.toContain('PRIVATE_TYPE_REF');
        expect(f.nativeElement.textContent).not.toContain('نسخه دریافت‌شده');
        expect(f.componentInstance.candidateReference).toBe('PRIVATE_GUARANTOR_REF');
        f.componentInstance.run('propose-guarantor', { candidateReference: f.componentInstance.candidateReference });
        const r = http.expectOne((q) => q.url.endsWith('/propose-guarantor'));
        expect(r.request.body.candidateReference).toBe('PRIVATE_GUARANTOR_REF');
        expect(r.request.body.expectedRevision).toBe('19');
        r.flush({}, { status: 409, statusText: 'Conflict' });
        f.destroy();
    });
    it('does not describe a prior manager decision as current after trusted HR changes', async () => {
        const f = await setup(),
            c = f.componentInstance;
        c.people = { ...people, managerReviewChanged: true };
        c.selected = {
            ...row,
            managerDecision: { value: 'APPROVED', materialRevision: '18', reason: 'previous technical review' },
        } as any;
        c.step = 'manager';
        f.detectChanges();
        expect(c.stepEvidence('manager')).toBe('تصمیم مربوط به نسخه قدیمی');
        expect(f.nativeElement.querySelector('[aria-labelledby="manager-title"] small').textContent).toContain(
            'بررسی دوباره لازم است',
        );
        http.expectNone((r) => r.method === 'POST');
        f.destroy();
    });
    it('explains whose action is next after an independent response, without changing server state', async () => {
        const f = await setup(),
            c = f.componentInstance;
        c.view = 'guarantor';
        c.selected = { ...row, guaranteeRequests: [{ state: 'ACCEPTED', decisionMaterialRevision: '18' }] } as any;
        expect(c.nextTask).toContain('پاسخ شما ثبت شده');
        c.view = 'manager';
        c.people = people;
        c.selected = { ...row, managerDecision: { value: 'APPROVED', materialRevision: '18' } } as any;
        expect(c.nextTask).toContain('اقدام دوباره لازم نیست');
        c.people = { ...people, managerReviewChanged: true };
        expect(c.nextTask).toContain('مسئول اقدام');
        http.expectNone((r) => r.method === 'POST');
        f.destroy();
    });
    it('does not substitute HR success when personnel context is unavailable', async () => {
        const f = await setup(true);
        expect(f.componentInstance.people).toBeNull();
        expect(f.nativeElement.textContent).toContain('به معنی رد درخواست نیست');
        http.expectNone((r) => r.method === 'POST');
        f.destroy();
    });
});

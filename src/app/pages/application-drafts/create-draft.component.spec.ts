import { TestBed, ComponentFixture } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { CreateDraftComponent } from './create-draft.component';
import { developmentRoutes } from '../../foundation/navigation/development-routes';
import { By } from '@angular/platform-browser';
import { BehaviorSubject } from 'rxjs';
import { ApplicationPeople, PERSONNEL_PRESENTATION } from '../../foundation/ui/personnel-presentation';
import { Dropdown } from 'primeng/dropdown';

describe('Create draft controlled UI (synthetic HTTP fixtures only)', () => {
    let fixture: ComponentFixture<CreateDraftComponent>;
    let http: HttpTestingController;
    let profile: BehaviorSubject<ApplicationPeople | null>;
    const matches = (r: { url: string }) => r.url.endsWith('/application-drafts');
    const result = { id: '11111111-1111-4111-8111-111111111111', notes: '', revision: '1', archivedAt: null };
    beforeEach(async () => {
        profile = new BehaviorSubject<ApplicationPeople | null>(null);
        await TestBed.configureTestingModule({
            providers: [{ provide: PERSONNEL_PRESENTATION, useValue: {own: () => profile} }],
            imports: [CreateDraftComponent, HttpClientTestingModule, RouterTestingModule],
        }).compileComponents();
        fixture = TestBed.createComponent(CreateDraftComponent);
        http = TestBed.inject(HttpTestingController);
        fixture.detectChanges();
        http.expectOne((r) => r.url.endsWith('/application-journeys/loan-types')).flush({
            items: [{ id: 'test-product', code: 'TEST', title: 'Synthetic loan' }],
        });
    });
    afterEach(() => {
        fixture.destroy();
        http.verify();
    });
    function fill() {
        const c = fixture.componentInstance;
        c.input.employeeRef = 'test-employee';
        c.input.loanTypeRef = 'test-product';
        c.input.calculationDate = '2026-10-16';
        return c;
    }
    it('uses stable employee and beneficiary references from the received profile', () => {
        const employee = {personRef:'hr-employee',fullName:'نمونه',regionRef:'R',unitTitle:'واحد',employmentStatus:'active'};
        profile.next({employee,beneficiary:{...employee,personRef:'hr-dependent'},guarantors:{},synthetic:true});
        const input = fixture.componentInstance.input;
        expect(input.employeeRef).toBe('hr-employee');
        expect(input.beneficiary).toEqual({kind:'dependent',ref:'hr-dependent'});
        profile.next({employee,beneficiary:null,guarantors:{},synthetic:true});
        expect(input.beneficiary).toEqual({kind:'employee',ref:'hr-employee'});
        profile.next(null);
        expect(input.employeeRef).toBe('');
    });
    it('locks the PrimeNG loan selector during a request without losing its identifier', async () => {
        const c=fill(); fixture.detectChanges(); await fixture.whenStable();
        const dropdown=fixture.debugElement.queryAll(By.directive(Dropdown))
            .map(d=>d.componentInstance as Dropdown).find(d=>d.inputId==='create-catalog-product')!;
        expect(dropdown.value).toBe('test-product');
        c.loading=true;fixture.detectChanges();expect(dropdown.disabled).toBeTrue();
        expect(c.input.loanTypeRef).toBe('test-product');
        c.loading=false;fixture.detectChanges();expect(dropdown.disabled).toBeFalse();
        expect(c.input.loanTypeRef).toBe('test-product');http.expectNone(matches);
    });
    it('renders labelled RTL fields and blocks empty submission without requests', async () => {
        await fixture.whenStable();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();
        expect(fixture.nativeElement.querySelector('button[type="submit"]').disabled).toBeTrue();
        for (const control of fixture.nativeElement.querySelectorAll('input:not([type="hidden"]),select,textarea'))
            expect(fixture.nativeElement.querySelector(`label[for="${control.id}"]`)).toBeTruthy();
        fixture.componentInstance.submit(false);
        http.expectNone(matches);
    });
    it('creates with technical result and separate employee reference; duplicate click does not write twice', () => {
        const c = fill();
        c.submit(true);
        c.submit(true);
        const r = http.expectOne(matches);
        expect(r.request.method).toBe('POST');
        expect(r.request.body.beneficiary).toEqual({ kind: 'employee', ref: 'test-employee' });
        expect(r.request.headers.get('Idempotency-Key')).toBeTruthy();
        r.flush(result);
        fixture.detectChanges();
        expect(c.created?.id).toBe(result.id);
        expect(fixture.nativeElement.textContent).toContain('شماره رسمی درخواست صادر نشده');
        c.submit(true);
        http.expectNone(matches);
    });
    it('preserves dependent identity without invented share or HR values', () => {
        const c = fill();
        c.input.beneficiary = { kind: 'dependent', ref: 'test-dependent' };
        c.submit(true);
        const r = http.expectOne(matches);
        expect(r.request.body.beneficiary.ref).toBe('test-dependent');
        expect(r.request.body.hrSnapshotRef).toBeUndefined();
        expect(r.request.body.share).toBeUndefined();
        r.flush(result);
    });
    it('unavailable contracts/unknown response retain exact key and payload with no mock success', () => {
        const c = fill();
        c.submit(true);
        const r = http.expectOne(matches);
        const key = r.request.headers.get('Idempotency-Key');
        const body = r.request.body;
        r.flush({}, { status: 503, statusText: 'Unavailable' });
        c.input.notes = 'changed after request';
        c.input.beneficiary.ref = 'changed';
        c.submit(true);
        http.expectNone(matches);
        expect(c.created).toBeNull();
        expect(c.error).toContain('IAM/HR');
        c.sendPending();
        const retry = http.expectOne(matches);
        expect(retry.request.headers.get('Idempotency-Key')).toBe(key);
        expect(retry.request.body).toEqual(body);
        retry.flush(result);
    });
    it('shows conflict without simulated success', () => {
        const c = fill();
        c.submit(true);
        http.expectOne(matches).flush({}, { status: 409, statusText: 'Conflict' });
        expect(c.created).toBeNull();
        expect(c.pending).toBeNull();
        expect(c.error).toContain('متعارض');
    });
    it('new route precedes UUID route and no development routes exist in production', () => {
        const routes = developmentRoutes(false);
        expect(routes.findIndex((r) => r.path === 'development/application-drafts/new')).toBeLessThan(
            routes.findIndex((r) => r.path === 'development/application-drafts/:id'),
        );
        expect(developmentRoutes(true)).toEqual([]);
    });
    it('continues the saved technical draft with a separate pinned idempotent workflow command', () => {
        const c = fixture.componentInstance;
        c.created = { ...result };
        const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
        c.startJourney();
        c.startJourney();
        const first = http.expectOne((r) => r.url.endsWith('/application-journeys'));
        const key = first.request.headers.get('Idempotency-Key');
        expect(first.request.body).toEqual({ draftId: result.id, expectedDraftRevision: '1' });
        first.flush({}, { status: 503, statusText: 'Unavailable' });
        c.created.revision = '9';
        c.startJourney();
        const retry = http.expectOne((r) => r.url.endsWith('/application-journeys'));
        expect(retry.request.headers.get('Idempotency-Key')).toBe(key);
        expect(retry.request.body.expectedDraftRevision).toBe('1');
        retry.flush({ id: '22222222-2222-4222-8222-222222222222' });
        expect(navigate).toHaveBeenCalledWith(['/loan/applications'], {
            queryParams: { application: '22222222-2222-4222-8222-222222222222', section: 'overview' },
        });
        expect(c.pendingJourney).toBeNull();
        expect(c.edits?.canLeave()).toBeTrue();
        c.startJourney();
        http.expectNone(r => r.url.endsWith('/application-journeys'));
    });
    it('does not create another draft after workflow conflict', () => {
        const c = fixture.componentInstance;
        c.created = { ...result };
        c.startJourney();
        http.expectOne((r) => r.url.endsWith('/application-journeys')).flush(
            {},
            { status: 409, statusText: 'Conflict' },
        );
        expect(c.created.id).toBe(result.id);
        expect(c.error).toContain('کارتابل');
        http.expectNone(matches);
    });
});

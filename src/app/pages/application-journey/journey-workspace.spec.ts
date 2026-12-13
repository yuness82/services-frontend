import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { JourneyComponent } from './journey.component';
describe('Employee task workspace safety', () => {
    let fixture: ComponentFixture<JourneyComponent>, http: HttpTestingController;
    const id = '11111111-1111-4111-8111-111111111111';
    const row = {
        id,
        revision: '4',
        materialRevision: '3',
        state: 'ACCEPTED',
        loanTypeRef: id,
        viewer: 'applicant',
        terms: { amount: { value: '9007199254740993.0100', unit: 'SYNTHETIC' }, months: 12 },
        guarantors: [],
        guaranteeRequests: [],
        officialApplicationNumber: null,
        financialObligation: false,
    };
    const match = (suffix: string) => (r: { url: string }) => r.url.endsWith('/application-journeys' + suffix);
    const details = () => {
        http.expectOne(match('/' + id + '/history')).flush([]);
        http.expectOne(match('/' + id + '/notifications')).flush([]);
    };
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [JourneyComponent, HttpClientTestingModule, RouterTestingModule],
        }).compileComponents();
        http = TestBed.inject(HttpTestingController);
        fixture = TestBed.createComponent(JourneyComponent);
        fixture.detectChanges();
        http.expectOne(match('')).flush({ items: [row], hasMore: false });
    });
    afterEach(() => {
        fixture.destroy();
        http.verify();
    });
    it('reads saved terms exactly and deep links the same application to evidence', async () => {
        fixture.componentInstance.open(id);
        http.expectOne(match('/' + id)).flush(row);
        details();
        fixture.detectChanges();
        await fixture.whenStable();
        expect(fixture.componentInstance.amount).toBe('9007199254740993.0100');
        const link = fixture.nativeElement.querySelector('a[href*="section=documents"]');
        expect(link?.getAttribute('href')).toContain('application=' + id);
    });
    it('retains local input after revision conflict and does not claim a save', () => {
        const c = fixture.componentInstance;
        c.selected = row as any;
        c.amount = '123.0100';
        fixture.detectChanges();
        const input = fixture.nativeElement.querySelector('#journey-amount');
        input.dispatchEvent(new Event('input', { bubbles: true }));
        c.saveTerms();
        http.expectOne(match('/' + id + '/save-terms')).flush({}, { status: 409, statusText: 'Conflict' });
        expect(c.amount).toBe('123.0100');
        expect(c.edits?.dirty).toBeTrue();
        expect(c.message).toBe('');
        expect(c.pending).toBeNull();
    });
    it('does not discard a separate guarantor input when terms save', () => {
        const c = fixture.componentInstance;
        c.selected = row as any;
        fixture.detectChanges();
        const input = fixture.nativeElement.querySelector('[data-edit-group="guarantor"] input');
        input.dispatchEvent(new Event('input', { bubbles: true }));
        c.amount = '12.00';
        c.unit = 'SYNTHETIC';
        c.saveTerms();
        http.expectOne(match('/' + id + '/save-terms')).flush(row);
        details();
        http.expectOne(match('')).flush({ items: [row], hasMore: false });
        expect(c.edits?.dirty).toBeTrue();
    });
    it('clears only the recovered operation edit group after an uncertain save', () => {
        const c = fixture.componentInstance;
        c.selected = row as any;
        fixture.detectChanges();
        fixture.nativeElement.querySelector('#journey-amount').dispatchEvent(new Event('input', { bubbles: true }));
        c.saveTerms();
        http.expectOne(match('/' + id + '/save-terms')).flush({}, { status: 503, statusText: 'Unavailable' });
        c.recoveryKey = c.pending!.key;
        c.recover();
        http.expectOne((r) => r.url.includes('/operations/')).flush(row);
        details();
        expect(c.pending).toBeNull();
        expect(c.edits?.dirty).toBeFalse();
    });
    it('keeps guarantor and manager workspace steps limited to the relevant view', () => {
        const c = fixture.componentInstance;
        c.view = 'guarantor';
        expect(c.steps.map((s) => s.id)).toEqual(['overview', 'guarantors', 'history']);
        c.view = 'manager';
        expect(c.steps.map((s) => s.id)).toEqual(['overview', 'manager', 'history']);
    });
    it('rejects unknown local step names without treating them as a banking state', () => {
        const c = fixture.componentInstance;
        c.selectStep('official-approval');
        expect(c.step).toBe('overview');
        http.expectNone((r) => r.method === 'POST');
    });
    it('clears selected data when UUID access is denied without a synthetic fallback', () => {
        const c = fixture.componentInstance;
        c.open(id);
        http.expectOne(match('/' + id)).flush({}, { status: 403, statusText: 'Forbidden' });
        expect(c.selected).toBeNull();
        expect(c.error).toContain('دامنه مجاز');
    });
    it('does not replace a newer selection with a late read response', () => {
        const c = fixture.componentInstance,
            other = '22222222-2222-4222-8222-222222222222';
        c.open(id);
        const old = http.expectOne(match('/' + id));
        c.open(other);
        http.expectOne(match('/' + other)).flush({ ...row, id: other });
        http.expectOne(match('/' + other + '/history')).flush([]);
        http.expectOne(match('/' + other + '/notifications')).flush([]);
        old.flush(row);
        expect(c.selected?.id).toBe(other);
    });
    it('does not show history received for an application that is no longer selected', () => {
        const c = fixture.componentInstance;
        c.selected = row as any;
        c.details();
        c.selected = { ...row, id: 'another-authorized-case' } as any;
        http.expectOne(match('/' + id + '/history')).flush([{ action: 'old' }]);
        http.expectOne(match('/' + id + '/notifications')).flush([{ kind: 'old' }]);
        expect(c.events).toEqual([]);
        expect(c.notices).toEqual([]);
    });
    it('does not replace a pending operation with recovery of an unrelated key', () => {
        const c = fixture.componentInstance;
        c.selected = row as any;
        c.run('prepare', {});
        http.expectOne(match('/' + id + '/prepare')).flush({}, { status: 503, statusText: 'Unavailable' });
        const key = c.pending!.key;
        c.recoveryKey = 'different';
        c.recover();
        http.expectNone((r) => r.url.includes('/operations/'));
        expect(c.pending?.key).toBe(key);
        expect(c.error).toContain('همان عملیات جاری');
    });
});

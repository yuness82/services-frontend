import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReviewComponent } from './review.component';
describe('RTL review workflow boundary', () => {
    let fixture: ComponentFixture<ReviewComponent>, http: HttpTestingController;
    const id = '11111111-1111-4111-8111-111111111111';
    const row = {
        id,
        revision: '1',
        state: 'DRAFT',
        target: { type: 'formula', versionId: id, revision: '1' },
        targetId: id,
        sourceSnapshot: { definition: {} },
        contentFingerprint: 'a'.repeat(64),
        authorRef: 'synthetic-author',
        reviewerRef: null,
        generation: 1,
        lastEventId: id,
        formallyApproved: false,
        financiallyActive: false,
    };
    const match = (suffix: string) => (r: { url: string }) => r.url.endsWith('/review-cases' + suffix);
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [NoopAnimationsModule, ReviewComponent, HttpClientTestingModule, RouterTestingModule],
        }).compileComponents();
        http = TestBed.inject(HttpTestingController);
        fixture = TestBed.createComponent(ReviewComponent);
        fixture.detectChanges();
        http.expectOne(match('')).flush({ items: [row], hasMore: false });
    });
    afterEach(() => {
        fixture.destroy();
        http.verify();
    });
    const refresh = (result: any) => {
        http.expectOne(match('/' + result.id + '/history')).flush([]);
        http.expectOne(match('')).flush({ items: [result], hasMore: false });
    };
    it('renders RTL and distinguishes technical review from formal approval/financial activation', () => {
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('تأیید رسمی، انتشار و اجرای مالی');
        http.expectNone((r) => r.url.includes('approve'));
    });
    it('creates only an explicitly pinned target with operation ID', () => {
        const c = fixture.componentInstance;
        c.versions = [{ id, revision: '7', label: 'fixture' }];
        c.versionId = id;
        c.create();
        const r = http.expectOne(match(''));
        expect(r.request.body.target).toEqual({ type: 'formula', versionId: id, revision: '7' });
        expect(r.request.body.actor).toBeUndefined();
        expect(r.request.headers.get('Idempotency-Key')).toBeTruthy();
        r.flush(row);
        refresh(row);
    });
    it('submits expected case revision without approving', () => {
        const c = fixture.componentInstance;
        c.selected = row as any;
        c.run('submit', { evaluationDate: '2026-01-01' });
        const r = http.expectOne(match('/' + id + '/submit'));
        expect(r.request.body.expectedRevision).toBe('1');
        r.flush({ ...row, state: 'SUBMITTED_FOR_REVIEW', revision: '2' });
        refresh(row);
        expect(c.selected!.formallyApproved).toBeFalse();
    });
    it('displays changed-source and conflict feedback', () => {
        const c = fixture.componentInstance;
        c.open(id);
        http.expectOne(match('/' + id)).flush({ ...row, sourceState: 'CHANGED_REASSESSMENT_REQUIRED' });
        http.expectOne(match('/' + id + '/history')).flush([]);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('یافته‌های قبلی فقط تاریخی‌اند');
        c.run('submit', { evaluationDate: '2026-01-01' });
        http.expectOne(match('/' + id + '/submit')).flush({}, { status: 409, statusText: 'Conflict' });
        expect(c.error).toContain('تعارض');
        expect(c.pending).toBeNull();
    });
    it('preserves payload/key after timeout and recovers without a second create', () => {
        const c = fixture.componentInstance;
        c.versions = [{ id, revision: '1', label: 'fixture' }];
        c.versionId = id;
        c.create();
        const r = http.expectOne(match('')),
            key = r.request.headers.get('Idempotency-Key')!;
        r.flush({}, { status: 503, statusText: 'Unavailable' });
        c.recoveryKey = key;
        c.recover();
        http.expectOne(match('/operations/' + key)).flush(row);
        http.expectOne(match('/' + id + '/history')).flush([]);
        expect(c.pending).toBeNull();
        http.expectNone((q) => q.method === 'POST');
    });
    it('registers explicit nonauthoritative expected decimals and missing precision references', () => {
        const c = fixture.componentInstance;
        c.selected = row as any;
        c.expectedValue = '0.30';
        c.expectedUnit = 'scalar';
        c.goldenDate = '2026-01-01';
        c.registerGolden();
        const r = http.expectOne(match('/' + id + '/golden'));
        expect(r.request.body.example.classification).toBe('SYNTHETIC_TECHNICAL');
        expect(r.request.body.example.expected.value).toBe('0.30');
        expect(r.request.body.example.precisionPolicy).toBeNull();
        r.flush(row);
        refresh(row);
    });
    it('denial clears worklist without synthetic fallback', () => {
        const c = fixture.componentInstance;
        c.load();
        http.expectOne(match('')).flush({}, { status: 403, statusText: 'Forbidden' });
        expect(c.items).toEqual([]);
        expect(c.error).toBeTruthy();
    });
});

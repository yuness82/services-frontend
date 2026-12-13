import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AssessmentComponent } from './assessment.component';
describe('Persian application readiness', () => {
    let fixture: any, c: AssessmentComponent, http: HttpTestingController;
    const item: any = {
        id: 'application',
        revision: '3',
        loanTypeRef: 'type',
        subject: { applicantRef: 'applicant', employeeRef: 'employee', beneficiaryRef: 'dependent' },
    };
    const result: any = {
        id: 'assessment',
        applicationId: item.id,
        applicationRevision: '3',
        assessedAt: '2026-10-17',
        fingerprint: 'fp',
        checks: [
            {
                id: 'same-region-applications',
                requirement: 'R6.18.21',
                result: 'FAIL',
                reason: 'در منطقه جاری درخواست در جریان وجود دارد.',
                blocksProgression: true,
                missingDependencies: [],
            },
        ],
        readiness: {
            technicalWorkflow: 'COMPLETE',
            businessChecks: 'FAILED',
            furtherReview: 'BLOCKED',
            activationBlockers: ['Q02'],
            officialSubmission: 'NOT_PERMITTED',
        },
        evidenceProvenance: [],
    };
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AssessmentComponent, HttpClientTestingModule, RouterTestingModule],
        }).compileComponents();
        fixture = TestBed.createComponent(AssessmentComponent);
        c = fixture.componentInstance;
        http = TestBed.inject(HttpTestingController);
        fixture.detectChanges();
        http.expectOne((r) => r.url.endsWith('/application-journeys')).flush({ items: [item], hasMore: false });
    });
    afterEach(() => {
        http.verify();
        fixture.destroy();
    });
    const open = () => {
        c.open(item);
        http.expectOne((r) => r.url.includes('/history')).flush([]);
    };
    it('renders RTL and no official submission action', () => {
        expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('شماره درخواست');
        expect(fixture.nativeElement.textContent).not.toContain('ارسال نهایی درخواست');
    });
    it('posts revision only with durable operation key and displays per-check blockers', () => {
        open();
        c.assess();
        const req = http.expectOne((r) => r.method === 'POST');
        expect(req.request.body).toEqual({ expectedRevision: '3' });
        expect(req.request.headers.get('Idempotency-Key')).toBeTruthy();
        req.flush(result);
        http.expectOne((r) => r.url.includes('/history')).flush([{ id: 'assessment' }]);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain(result.checks[0].reason);
        expect(c.result!.readiness.officialSubmission).toBe('NOT_PERMITTED');
    });
    it('unknown operation retains same key and payload for retry', () => {
        open();
        c.assess();
        const first = http.expectOne((r) => r.method === 'POST'),
            key = first.request.headers.get('Idempotency-Key');
        first.flush({}, { status: 503, statusText: 'Unavailable' });
        expect(c.pending).toBeTruthy();
        c.retry();
        const second = http.expectOne((r) => r.method === 'POST');
        expect(second.request.headers.get('Idempotency-Key')).toBe(key);
        expect(second.request.body).toEqual({ expectedRevision: '3' });
        second.flush(result);
        http.expectOne((r) => r.url.includes('/history')).flush([]);
    });
    it('stale assessment shows explicit warning rather than current PASS', () => {
        open();
        c.read('assessment');
        http.expectOne((r) => r.url.includes('/assessment?')).flush({
            ...result,
            freshness: { state: 'STALE', reasons: ['HR_CHANGED'] },
            currentReadiness: { ...result.readiness, businessChecks: 'STALE_REASSESSMENT_REQUIRED' },
        });
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('کهنه');
        expect(fixture.nativeElement.textContent).toContain('اطلاعات منابع انسانی تغییر کرده');
        expect(c.result!.freshness?.reasons).toContain('HR_CHANGED');
    });
    it('denied or unavailable worklist never substitutes fixtures', () => {
        c.load();
        http.expectOne((r) => r.url.endsWith('/application-journeys')).flush(
            {},
            { status: 503, statusText: 'Unavailable' },
        );
        expect(c.items).toEqual([]);
        expect(c.error).toContain('IAM');
    });
    it('revision conflict clears failed command and requires reread', () => {
        open();
        c.assess();
        http.expectOne((r) => r.method === 'POST').flush({}, { status: 409, statusText: 'Conflict' });
        expect(c.pending).toBeNull();
        expect(c.error).toContain('نسخه جدید');
    });
    it('groups specialist findings without changing the blocking assessment or losing full results', () => {
        c.result = {
            ...result,
            checks: [
                ...result.checks,
                {
                    id: 'collateral:case:legal',
                    result: 'EVIDENCE_UNAVAILABLE',
                    reason: 'تأیید قانونی موجود نیست',
                    blocksProgression: true,
                },
            ],
        };
        expect(c.visibleChecks.length).toBe(1);
        expect(c.specializedChecks).toBe(1);
        c.showAllChecks = true;
        expect(c.visibleChecks.length).toBe(2);
        expect(c.result!.readiness.officialSubmission).toBe('NOT_PERMITTED');
        expect(c.evidenceTimeAvailable('1970-01-01T00:00:00.000Z')).toBeFalse();
    });
    it('mixed batch preserves independent per-item outcomes', () => {
        c.view = 'administrator';
        c.items = [item, { ...item, id: 'second', loanTypeRef: 'another-type', revision: '9' }];
        c.toggle(item.id);
        c.toggle('second');
        c.batch();
        const r = http.expectOne((r) => r.url.includes('/batch'));
        expect(r.request.body.items.map((i: any) => i.expectedRevision)).toEqual(['3', '9']);
        r.flush({
            atomicBatch: false,
            officialGroupReview: false,
            results: [
                { id: item.id, status: 'ASSESSED', result },
                { id: 'second', status: 'NOT_ASSESSED', httpStatus: 403 },
            ],
        });
        expect(c.batchResults.length).toBe(2);
        expect(c.batchResults[1].status).toBe('NOT_ASSESSED');
    });
    it('keeps employee explanations separate from exact support diagnostics without mutating findings', () => {
        c.result = {
            ...result,
            checks: [
                {
                    ...result.checks[0],
                    id: 'documents',
                    reason: 'PRIVATE_SOURCE_REASON',
                    requirement: 'R6.18.24',
                    evidenceSource: 'PRIVATE_SOURCE',
                },
            ],
        };
        const before = JSON.stringify(c.result);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('مدارک شما هنوز کامل');
        expect(fixture.nativeElement.textContent).not.toContain('PRIVATE_SOURCE_REASON');
        expect(JSON.stringify(c.result)).toBe(before);
        c.view = 'administrator';
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('PRIVATE_SOURCE_REASON');
        expect(fixture.nativeElement.textContent).toContain('R6.18.24');
        expect(fixture.nativeElement.textContent).toContain('FAIL');
        expect(c.result!.readiness.officialSubmission).toBe('NOT_PERMITTED');
    });
});

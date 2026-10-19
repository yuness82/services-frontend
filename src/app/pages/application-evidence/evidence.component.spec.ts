import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { EvidenceComponent } from './evidence.component';
describe('Application documents and inquiries RTL', () => {
    let fixture: any, c: EvidenceComponent, http: HttpTestingController;
    const application: any = { id: 'application', revision: '4', loanTypeRef: 'type' },
        target = { key: 'identity', typeRef: 'identity', required: true, kind: 'applicant', subjectRef: 'synthetic' },
        checklist = {
            applicationRevision: '4',
            policyReference: { id: 'policy', revision: '2' },
            blockers: [],
            documents: [{ target, document: { state: 'MISSING' } }],
            inquiries: [],
        };
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [EvidenceComponent, HttpClientTestingModule, RouterTestingModule],
        }).compileComponents();
        fixture = TestBed.createComponent(EvidenceComponent);
        c = fixture.componentInstance;
        http = TestBed.inject(HttpTestingController);
        fixture.detectChanges();
        http.expectOne((r) => r.url.endsWith('/application-journeys')).flush({ items: [application], hasMore: false });
    });
    afterEach(() => {
        fixture.destroy();
        http.verify();
    });
    const refresh = () => {
        http.expectOne((r) => r.url.endsWith('/application-evidence/application')).flush(structuredClone(checklist));
        http.expectOne((r) => r.url.endsWith('/inquiry-checklist')).flush({
            connection: 'NOT_CONNECTED',
            targets: [],
            blockers: [],
        });
    };
    it('renders RTL and missing document separately from production approval', () => {
        c.open(application);
        refresh();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('دریافت نشده');
        expect(fixture.nativeElement.textContent).toContain('تعهد مالی فعال نیست');
    });
    it('uses multipart File and durable key without client actor or reviewer claims', () => {
        c.open(application);
        refresh();
        c.files.identity = new File(['%PDF-1.4\n%%EOF'], 'test.pdf', { type: 'application/pdf' });
        c.upload(checklist.documents[0]);
        const r = http.expectOne((r) => r.method === 'POST');
        expect(r.request.body instanceof FormData).toBeTrue();
        expect(r.request.body.get('expectedApplicationRevision')).toBe('4');
        expect(r.request.body.get('reviewer')).toBeNull();
        expect(r.request.headers.get('Idempotency-Key')).toBeTruthy();
        r.flush({ id: 'document' });
        refresh();
    });
    it('unknown upload preserves File/body/key for retry and known rejection does not hide error', () => {
        c.open(application);
        refresh();
        c.files.identity = new File(['test'], 'test.pdf', { type: 'application/pdf' });
        c.upload(checklist.documents[0]);
        const r = http.expectOne((r) => r.method === 'POST'),
            key = r.request.headers.get('Idempotency-Key');
        r.flush({}, { status: 503, statusText: 'Unavailable' });
        expect(c.pending).toBeTruthy();
        c.retry();
        const retry = http.expectOne((r) => r.method === 'POST');
        expect(retry.request.headers.get('Idempotency-Key')).toBe(key);
        retry.flush({}, { status: 400, statusText: 'Bad file' });
        expect(c.pending).toBeNull();
        expect(c.error).toContain('نوع محتوا');
    });
    it('queued inquiry command returns without faking a verified response', () => {
        c.open(application);
        refresh();
        c.requestInquiry({ key: 'applicant:debt' });
        const r = http.expectOne((r) => r.url.endsWith('/inquiries'));
        expect(r.request.body).toEqual({ expectedApplicationRevision: '4', targetKey: 'applicant:debt' });
        r.flush({ state: 'QUEUED' });
        refresh();
        expect(c.pending).toBeNull();
        expect(c.checklist.inquiries).toEqual([]);
    });
    it('clears only the persisted inquiry reason after an operational save', () => {
        c.open(application);
        refresh();
        c.reasons['job'] = 'synthetic retry reason';
        c.reasons['other'] = 'unrelated unsaved reason';
        const saved = spyOn(c.edits!, 'saved');
        c.operateInquiry({ id: 'job', revision: '2' }, 'cancel');
        http.expectOne(r => r.url.endsWith('/job/cancel')).flush({});
        refresh();
        expect(c.reasons['job']).toBeUndefined();
        expect(c.reasons['other']).toBe('unrelated unsaved reason');
        expect(saved).toHaveBeenCalledWith('inquiry:job');
    });
    it('missing IAM never substitutes synthetic data', () => {
        c.load();
        http.expectOne((r) => r.url.endsWith('/application-journeys')).flush(
            {},
            { status: 503, statusText: 'Unavailable' },
        );
        expect(c.items).toEqual([]);
        expect(c.error).toContain('هویت');
    });
    it('shows no technical metadata to employee and retains replacement history', () => {
        c.open(application);
        refresh();
        c.checklist.documents[0].document = {
            id: 'document',
            revision: 'SECRET_REVISION',
            versions: [
                {
                    id: 'old',
                    state: 'SUPERSEDED',
                    fileVersion: 'PRIVATE_STORAGE',
                    originalFilename: 'old.pdf',
                    uploadedAt: '2026-10-19',
                    businessVerification: {},
                },
                {
                    id: 'new',
                    state: 'RECEIVED',
                    fileVersion: 'PRIVATE_NEW',
                    originalFilename: 'new.pdf',
                    uploadedAt: '2026-10-19',
                    businessVerification: { status: 'PENDING_BUSINESS_VERIFICATION' },
                },
            ],
        };
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('نسخه‌های قبلی');
        expect(fixture.nativeElement.textContent).not.toContain('PRIVATE_STORAGE');
        expect(fixture.nativeElement.textContent).not.toContain('SECRET_REVISION');
        expect(c.latest(c.checklist.documents[0]).id).toBe('new');
        expect(c.checklist.documents[0].document.versions.length).toBe(2);
    });
    it('explains inquiry outage rather than showing a completed or empty-success state', () => {
        c.open(application);
        http.expectOne((r) => r.url.endsWith('/application-evidence/application')).flush(checklist);
        http.expectOne((r) => r.url.endsWith('/inquiry-checklist')).flush(
            {},
            { status: 503, statusText: 'Unavailable' },
        );
        expect(c.inquiryError).toContain('نبود پاسخ');
        expect(c.inquiryChecklist).toBeNull();
    });
    it('does not offer fresh duplicate inquiry commands for existing pending or uncertain work', () => {
        c.open(application);
        refresh();
        c.checklist.inquiries = [{ target: { key: 'debt' }, state: 'UNKNOWN' }];
        expect(c.canRequest({ key: 'debt' })).toBeFalse();
        expect(c.canRequest({ key: 'new' })).toBeTrue();
    });
});

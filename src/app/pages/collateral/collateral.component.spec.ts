import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { CollateralComponent } from './collateral.component';
describe('Persian RTL collateral persistence boundary', () => {
    let fixture: any, c: CollateralComponent, http: HttpTestingController;
    const app: any = { id: 'application', loanTypeRef: 'type', revision: '3' },
        p: any = {
            id: 'property',
            revision: '1',
            applicationId: app.id,
            state: 'REGISTERED_UNVERIFIED',
            modifiedAt: '2026-10-17',
            data: {
                deedNumber: 'سند۱',
                deedKind: 'ORIGINAL',
                provinceRef: 'province',
                cityRef: 'city',
                sellerReference: 'seller',
                ownerReference: 'owner',
                documents: [],
            },
        };
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CollateralComponent, HttpClientTestingModule, RouterTestingModule],
        }).compileComponents();
        fixture = TestBed.createComponent(CollateralComponent);
        c = fixture.componentInstance;
        http = TestBed.inject(HttpTestingController);
        fixture.detectChanges();
        http.expectOne((r) => r.url.endsWith('/application-journeys')).flush({ items: [app], hasMore: false });
    });
    afterEach(() => http.verify());
    it('renders RTL, distinct seller and owner, and unavailable legal activation', () => {
        expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('ثبت قانونی رهن،پرداخت و ارسال رسمی فعال نیست');
    });
    it('shows empty property state through API', () => {
        c.open(app);
        http.expectOne((r) => r.url.endsWith('/application-collateral/application')).flush({
            applicationRevision: '3',
            items: [],
        });
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('ملکی ثبت نشده است');
    });
    it('sends exact property command with durable operation key, not client authority', () => {
        c.selected = app;
        c.applicationRevision = '3';
        c.property = p.data;
        c.saveProperty();
        const req = http.expectOne((r) => r.method === 'POST' && r.url.endsWith('/properties'));
        expect(req.request.headers.get('Idempotency-Key')).toMatch(/^[0-9a-f-]{36}$/);
        expect(req.request.body.expectedApplicationRevision).toBe('3');
        expect(req.request.body.data.sellerReference).not.toBe(req.request.body.data.ownerReference);
        expect(req.request.body.actorRef).toBeUndefined();
        req.flush({ message: 'missing IAM' }, { status: 503, statusText: 'Unavailable' });
        expect(c.pending).toBeTruthy();
    });
    it('retries identical payload and operation ID after uncertain response', () => {
        c.selected = app;
        c.applicationRevision = '3';
        c.property = p.data;
        c.saveProperty();
        const first = http.expectOne((r) => r.method === 'POST');
        const key = first.request.headers.get('Idempotency-Key'),
            body = first.request.body;
        first.flush({}, { status: 503, statusText: 'Unknown' });
        c.property.deedNumber = 'local unsaved edit';
        c.retry();
        const second = http.expectOne((r) => r.method === 'POST');
        expect(second.request.headers.get('Idempotency-Key')).toBe(key);
        expect(second.request.body).toEqual(body);
        second.flush({}, { status: 503, statusText: 'Unknown' });
    });
    it('displays CAS conflict and does not present success', () => {
        c.selected = app;
        c.applicationRevision = '3';
        c.property = p.data;
        c.saveProperty();
        http.expectOne((r) => r.method === 'POST').flush({}, { status: 409, statusText: 'Conflict' });
        expect(c.error).toContain('تعارض');
        expect(c.pending).toBeNull();
        expect(c.message).toBe('');
    });
    it('unavailable identity never produces mock catalog or application', () => {
        c.load();
        http.expectOne((r) => r.url.endsWith('/application-journeys')).flush(
            {},
            { status: 503, statusText: 'Unavailable' },
        );
        expect(c.items).toEqual([]);
        expect(c.error).toContain('داده جایگزین');
    });
    it('keeps document evidence as version references without arbitrary URL', () => {
        c.document = { itemId: 'i', versionId: 'v', purpose: 'DEED' };
        c.addDocument();
        expect(c.property.documents).toEqual([{ itemId: 'i', versionId: 'v', purpose: 'DEED' }]);
        c.document = { itemId: 'i', versionId: 'v', purpose: 'DEED' };
        c.addDocument();
        expect(c.property.documents.length).toBe(1);
        expect(c.error).toContain('تکراری');
    });
});

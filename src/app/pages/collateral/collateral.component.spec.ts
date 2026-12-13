import { NoopAnimationsModule } from '@angular/platform-browser/animations';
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
            imports: [NoopAnimationsModule, CollateralComponent, HttpClientTestingModule, RouterTestingModule],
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
    function select(record = p) {
        c.selected = app;
        c.selectProperty(record);
        http.expectOne((r) => r.url.endsWith('/application-collateral/application/' + record.id)).flush({
            property: record,
            valuations: [],
            preparations: [],
        });
        http.expectOne((r) => r.url.endsWith('/' + record.id + '/readiness')).flush({
            checks: [],
            technicalState: 'AWAITING_EXTERNAL_VERIFICATION',
            legalCompletion: 'NOT_ENABLED',
            valuationId: null,
        });
        fixture.detectChanges();
    }
    it('offers eight discoverable sections without rendering all forms as one page', () => {
        select();
        expect(c.sections.length).toBe(8);
        expect(fixture.nativeElement.querySelectorAll('nav[aria-label="بخش‌های پرونده ملک"] button').length).toBe(8);
        expect(fixture.nativeElement.querySelector('#deed-number').closest('[hidden]')).toBeTruthy();
        c.showSection('property');
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('#deed-number').closest('[hidden]')).toBeNull();
    });
    it('retains local property values while moving between sections', () => {
        select();
        c.property.deedNumber = 'ویرایش محلی';
        c.edits!.mark('property');
        c.showSection('documents');
        c.showSection('property');
        fixture.detectChanges();
        expect(c.property.deedNumber).toBe('ویرایش محلی');
        expect(c.edits!.dirty).toBeTrue();
    });
    it('cancelled record switching retains local values and sends no replacement request', async () => {
        select();
        c.property.deedNumber = 'حفظ ورودی';
        c.edits!.mark('property');
        c.newProperty();
        const dialog = document.querySelector('dialog')!;
        expect(dialog).toBeTruthy();
        (dialog.querySelector('button') as HTMLButtonElement).click();
        await Promise.resolve();
        expect(c.propertyId).toBe('property');
        expect(c.property.deedNumber).toBe('حفظ ورودی');
    });
    it('ignores a late detail response after another property is selected', () => {
        c.selected = app;
        c.selectProperty(p);
        const old = http.expectOne((r) => r.url.endsWith('/application/property'));
        const oldReady = http.expectOne((r) => r.url.endsWith('/property/readiness'));
        const newer = { ...p, id: 'newer' };
        c.selectProperty(newer);
        http.expectOne((r) => r.url.endsWith('/application/newer')).flush({
            property: newer,
            valuations: [],
            preparations: [],
        });
        http.expectOne((r) => r.url.endsWith('/newer/readiness')).flush({ checks: [], valuationId: 'new' });
        old.flush({ property: p, valuations: [{ id: 'old' }], preparations: [] });
        oldReady.flush({ checks: [], valuationId: 'old' });
        expect(c.detail!.property.id).toBe('newer');
        expect(c.readiness!.valuationId).toBe('new');
    });
    it('retains exact monetary strings and explicit dates in valuation commands', () => {
        select();
        c.applicationRevision = '3';
        c.valuation.value = { value: '9007199254740993.00000000000000000001', unit: 'SYNTHETIC' };
        c.valuation.valuationDate = '2026-10-23';
        c.saveValuation();
        const req = http.expectOne((r) => r.method === 'POST');
        expect(req.request.body.data.value.value).toBe('9007199254740993.00000000000000000001');
        expect(req.request.body.data.valuationDate).toBe('2026-10-23');
        req.flush({}, { status: 503, statusText: 'Unknown' });
    });
    it('prevents a second command from replacing an uncertain operation', () => {
        c.selected = app;
        c.saveProperty();
        const first = http.expectOne((r) => r.method === 'POST');
        first.flush({}, { status: 503, statusText: 'Unknown' });
        const key = c.pending!.key;
        c.command('another', {});
        expect(c.pending!.key).toBe(key);
    });
    it('preserves edits on CAS rejection and inspects the server separately', () => {
        select();
        c.property.deedNumber = 'LOCAL';
        c.edits!.mark('property');
        c.saveProperty();
        http.expectOne((r) => r.method === 'POST').flush({}, { status: 409, statusText: 'Conflict' });
        c.inspectConflict();
        http.expectOne((r) => r.url.endsWith('/application/property')).flush({
            property: { ...p, revision: '2' },
            valuations: [],
            preparations: [],
        });
        expect(c.conflicted).toBeTrue();
        expect(c.property.deedNumber).toBe('LOCAL');
        expect(c.serverConflict!.property.revision).toBe('2');
        expect(c.edits!.dirty).toBeTrue();
    });
    it('does not replace local input when recovering an unrelated operation', () => {
        select();
        c.property.deedNumber = 'LOCAL';
        c.edits!.mark('property');
        c.recoveryKey = 'other';
        c.recover();
        http.expectOne((r) => r.url.endsWith('/operations/other')).flush({ id: 'historical' });
        expect(c.property.deedNumber).toBe('LOCAL');
        expect(c.edits!.dirty).toBeTrue();
    });
    it('clears the obsolete conflict alert only after explicit server adoption', () => {
        select();
        c.error = 'تعارض نسخه';
        c.conflicted = true;
        c.inspectConflict();
        const server = { ...p, revision: '2' };
        http.expectOne((r) => r.url.endsWith('/application/property')).flush({
            property: server,
            valuations: [],
            preparations: [],
        });
        expect(c.error).toBe('تعارض نسخه');
        c.adoptServer();
        expect(c.error).toBe('');
        expect(c.conflicted).toBeFalse();
        http.expectOne((r) => r.url.endsWith('/application/property')).flush({
            property: server,
            valuations: [],
            preparations: [],
        });
        http.expectOne((r) => r.url.endsWith('/property/readiness')).flush({ checks: [], valuationId: null });
        http.expectOne((r) => r.url.endsWith('/application-collateral/application')).flush({
            applicationRevision: '3',
            items: [server],
        });
        http.expectOne((r) => r.url.endsWith('/application/property')).flush({
            property: server,
            valuations: [],
            preparations: [],
        });
        http.expectOne((r) => r.url.endsWith('/property/readiness')).flush({ checks: [], valuationId: null });
        expect(c.propertyRevision).toBe('2');
    });
    it('clears entry forms only after confirmed record switch', () => {
        select();
        c.valuation.notes = 'previous';
        c.mortgage.permitReference = 'previous';
        c.newProperty();
        expect(c.valuation.notes).toBe('');
        expect(c.mortgage.permitReference).toBe('');
    });
    it('keeps unknown findings explicit and missing evidence distinct from rejection', () => {
        expect(c.statusLabel('NOT_REGISTERED_AUTHORITATIVELY')).toBe('پرداخت معتبر ثبت نشده');
        expect(c.statusLabel('PROPERTY')).toBe('ثبت یا اصلاح مشخصات ملک');
        expect(c.statusLabel('REGISTERED_EVIDENCE_BOUND')).toContain('تأیید قانونی مستقل');
        expect(c.resultLabel('FUTURE')).toContain('ناشناخته');
        expect(c.findingMessage({ id: 'usage', result: 'BLOCKED', reason: '', requirement: 'R' })).toContain(
            'هویت معتبر',
        );
        expect(c.findingMessage({ id: 'usage', result: 'FAIL', reason: '', requirement: 'R' })).toContain(
            'تعارض استفاده',
        );
        expect(c.findingMessage({ id: 'value', result: 'BLOCKED', reason: '', requirement: 'R' })).toContain(
            'در دسترس نیست',
        );
    });
    it('labels tariffs as explicit source choices without inventing fee calculation', () => {
        c.choices.tariff = [
            {
                id: 't',
                revision: '1',
                kind: 'tariff',
                regionRef: 'r',
                data: { fee: { value: '0.0000000001', unit: 'TEST' } },
            },
        ];
        c.valuation.tariffId = 't';
        expect(c.selectedTariff!.data.fee.value).toBe('0.0000000001');
    });
    it('paginates only through the actual list API', () => {
        c.hasMoreApplications = true;
        c.page(1);
        const req = http.expectOne((r) => r.url.endsWith('/application-journeys'));
        expect(req.request.params.get('offset')).toBe('20');
        req.flush({ items: [], hasMore: false });
        expect(c.hasMoreApplications).toBeFalse();
    });
    it('accepts exact decimal input in the actual valuation form after template extraction', async () => {
        select();
        c.view = 'administrator';
        c.showSection('valuations');
        fixture.detectChanges();
        await fixture.whenStable();
        const input = fixture.nativeElement.querySelector('#valuation-value') as HTMLInputElement;
        input.value = '100.00000000000000000001';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        await fixture.whenStable();
        fixture.detectChanges();
        expect(input.validity.patternMismatch).toBeFalse();
        expect(c.valuation.value.value).toBe('100.00000000000000000001');
    });
});

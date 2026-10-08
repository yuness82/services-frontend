import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MessageService } from 'primeng/api';
import { LoanReportsComponent } from './loan-reports.component';
import { spreadsheetXml } from './report-export';

describe('Installment reports', () => {
    let component: LoanReportsComponent, http: HttpTestingController;
    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [LoanReportsComponent, HttpClientTestingModule, NoopAnimationsModule], providers: [MessageService] }).compileComponents();
        component = TestBed.createComponent(LoanReportsComponent).componentInstance; http = TestBed.inject(HttpTestingController);
    });
    afterEach(() => http.verify());
    it('requires a valid date range before requesting a report', () => {
        component.search(); http.expectNone(() => true);
        component.form.patchValue({ fromDate: '2026-11-01', toDate: '2026-10-01' }); component.search();
        http.expectNone(() => true); expect(component.error).toContain('پایان');
    });
    it('keeps results after unlock and clears them when filters change', () => {
        component.form.patchValue({ toDate: '2026-10-01', personnelNo: 123 }); component.search(); component.search();
        const req = http.expectOne(r => r.url.endsWith('loan-reports/installments'));
        expect(req.request.params.get('personnelNo')).toBe('123'); expect(req.request.params.get('page')).toBe('1');
        req.flush({ data: [], total: 0, page: 1, limit: 25, summary: {} });
        expect(component.report).not.toBeNull(); expect(component.form.enabled).toBeTrue();
        component.form.controls.personnelNo.setValue(124); expect(component.report).toBeNull();
    });
    it('restores controls and explains missing organization', () => {
        component.form.patchValue({ toDate: '2026-10-01' }); component.search();
        http.expectOne(() => true).flush({}, { status: 403, statusText: 'Forbidden' });
        expect(component.loading).toBeFalse(); expect(component.error).toContain('واحد سازمانی');
    });
    it('exports exact large amounts as text and escapes XML and formula-like cells', () => {
        const xml = spreadsheetXml(['گزارش'], [['90071992547409931', '=1+1', '<script>&\u0001']]);
        const doc = new DOMParser().parseFromString(xml, 'application/xml');
        expect(doc.querySelector('parsererror')).toBeNull();
        const cells = Array.from(doc.getElementsByTagName('Data'));
        expect(cells.map(cell => cell.textContent)).toEqual(['گزارش', '90071992547409931', '=1+1', '<script>&']);
        expect(cells.every(cell => cell.getAttribute('ss:Type') === 'String')).toBeTrue();
    });
});

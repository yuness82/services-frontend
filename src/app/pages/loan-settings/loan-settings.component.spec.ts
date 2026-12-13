import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MessageService } from 'primeng/api';
import { LoanSettingsComponent } from './loan-settings.component';
import { environment } from 'src/environments/environment';

describe('Loan settings page', () => {
    let component: LoanSettingsComponent, http: HttpTestingController;
    const endpoint = `${environment.apiUrl}loan-settings`;
    const settings = { maxGuarantees: 2, dueDay: 20, cutoffDay: 10, maxTotalLoanAmount: null, revision: 7 };
    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [LoanSettingsComponent, HttpClientTestingModule, NoopAnimationsModule], providers: [MessageService] }).compileComponents();
        component = TestBed.createComponent(LoanSettingsComponent).componentInstance;
        http = TestBed.inject(HttpTestingController);
    });
    afterEach(() => http.verify());
    it('does not submit settings for a read-only user', () => {
        component.ngOnInit(); http.expectOne(endpoint).flush({ ...settings, canEdit: false });
        component.save(); http.expectNone(endpoint); expect(component.form.disabled).toBeTrue();
    });
    it('sends the loaded revision and preserves edits on a conflict', () => {
        component.ngOnInit(); http.expectOne(endpoint).flush({ ...settings, canEdit: true });
        component.form.controls.dueDay.setValue(25); component.save(); component.save();
        const req = http.expectOne(endpoint); expect(req.request.body.revision).toBe(7);
        req.flush({}, { status: 409, statusText: 'Conflict' });
        expect(component.error).toContain('هم‌زمان'); expect(component.form.value.dueDay).toBe(25); expect(component.form.enabled).toBeTrue();
    });
    it('keeps the returned dates after restoring the preview form', () => {
        component.previewForm.setValue({ paymentDate: '2026-10-01', months: 1 }); component.preview();
        http.expectOne(`${endpoint}/due-dates`).flush({ installments: [{ number: 1, dueDate: '2026-10-12', jalaliDueDate: '1405/07/20' }] });
        expect(component.dates.length).toBe(1);
        component.previewForm.controls.months.setValue(2); expect(component.dates).toEqual([]);
    });
});

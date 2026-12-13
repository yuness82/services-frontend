import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { LoanCalculatorComponent } from './loan-calculator.component';
import { environment } from 'src/environments/environment';

describe('LoanCalculatorComponent', () => {
    let component: LoanCalculatorComponent;
    let http: HttpTestingController;
    const input = { principal: 1000, annualRate: 0, months: 3, method: 'FLAT' };
    const result = {
        ...input, currency: 'IRR', estimateOnly: true, totalDebt: 1000,
        totalInterest: 0, firstInstallment: 334, regularInstallment: 333,
        installments: [{ number: 1, amount: 334 }, { number: 2, amount: 333 }, { number: 3, amount: 333 }],
    };
    const endpoint = `${environment.apiUrl}loan-calculator/calculate`;
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [LoanCalculatorComponent, HttpClientTestingModule, NoopAnimationsModule, RouterTestingModule],
        }).compileComponents();
        component = TestBed.createComponent(LoanCalculatorComponent).componentInstance;
        http = TestBed.inject(HttpTestingController);
    });
    afterEach(() => http.verify());

    it('does not submit an incomplete form', () => {
        component.calculate();
        http.expectNone(endpoint);
        expect(component.form.touched).toBeTrue();
    });
    it('submits once and clears the result when input changes', () => {
        component.form.setValue(input);
        component.calculate();
        component.calculate();
        const req = http.expectOne(endpoint);
        expect(req.request.body).toEqual(input);
        expect(component.form.disabled).toBeTrue();
        req.flush(result);
        expect(component.result?.totalDebt).toBe(1000);
        expect(component.form.enabled).toBeTrue();
        component.form.controls.months.setValue(4);
        expect(component.result).toBeNull();
    });
    it('rejects a response whose installments do not reconcile', () => {
        component.form.setValue(input);
        component.calculate();
        http.expectOne(endpoint).flush({ ...result, totalDebt: 1001 });
        expect(component.result).toBeNull();
        expect(component.error).toContain('معتبر نیست');
    });
    it('restores the form after a network failure', () => {
        component.form.setValue(input);
        component.calculate();
        http.expectOne(endpoint).error(new ProgressEvent('error'));
        expect(component.result).toBeNull();
        expect(component.loading).toBeFalse();
        expect(component.form.enabled).toBeTrue();
        expect(component.error).toContain('ارتباط');
    });
    it('renders the calculated installments in the Persian view', () => {
        const fixture = TestBed.createComponent(LoanCalculatorComponent);
        fixture.detectChanges();
        fixture.componentInstance.form.setValue(input);
        fixture.componentInstance.calculate();
        http.expectOne(endpoint).flush(result);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('نتیجه برآورد');
        expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(3);
    });
});

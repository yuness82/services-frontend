import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { FormulaEvaluatorComponent } from './formula-evaluator.component';
describe('Stored formula preview', () => {
    let component: FormulaEvaluatorComponent, http: HttpTestingController;
    beforeEach(async () => {
        await TestBed.configureTestingModule({ imports: [FormulaEvaluatorComponent, HttpClientTestingModule, NoopAnimationsModule] }).compileComponents();
        component = TestBed.createComponent(FormulaEvaluatorComponent).componentInstance; http = TestBed.inject(HttpTestingController);
    });
    afterEach(() => http.verify());
    it('rejects nonnumeric/nonboolean JSON operands before sending', () => {
        component.form.patchValue({ formulaId: 1, context: '{"Amount":"1000"}' }); component.calculate();
        http.expectNone(() => true); expect(component.error).toContain('JSON');
    });
    it('retains boolean false results and invalidates them on input changes', () => {
        component.form.patchValue({ formulaId: 1, context: '{"Flag":false}' }); component.calculate(); component.calculate();
        http.expectOne(r => r.url.endsWith('calculating-formula/calculate')).flush({ result: false, formulaText: 'false', evaluationId: 5 });
        expect(component.result?.result).toBeFalse(); expect(component.loading).toBeFalse();
        component.form.controls.context.setValue('{}'); expect(component.result).toBeNull();
    });
});

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ExpressionEditorComponent } from './expression-editor.component';
import { VariableExplorerComponent } from './variable-explorer.component';
import { FormulaComponent } from './formula.component';
import { FormulaDefinition, FormulaVariable } from './formula.client';
import { decimalInputValid, expressionInputs, readableExpression, unitLabel } from './formula-presentation';
import { By } from '@angular/platform-browser';
import { Dropdown } from 'primeng/dropdown';

const variable: FormulaVariable = {
    id: 'installmentNumber',
    label: 'شماره قسط',
    type: 'decimal',
    unit: 'count',
    origin: 'internal',
    availability: 'SYNTHETIC_ONLY',
    requirement: 'R6.5.01',
};
const external: FormulaVariable = {
    ...variable,
    id: 'fixedSalary',
    label: 'حقوق ثابت',
    unit: 'money:unspecified',
    origin: 'hr-payroll',
    availability: 'EXTERNAL_UNAVAILABLE',
};
describe('Guided formula construction', () => {
    it('preserves boolean false through PrimeNG selection and locks recursive controls', async()=>{
        await TestBed.configureTestingModule({imports:[ExpressionEditorComponent]}).compileComponents();
        const f=TestBed.createComponent(ExpressionEditorComponent),c=f.componentInstance;
        c.node={kind:'literal',type:'boolean',unit:'boolean',value:true};f.detectChanges();await f.whenStable();
        const target=f.debugElement.queryAll(By.directive(Dropdown)).find(d=>
            (d.componentInstance as Dropdown).options.some(o=>o.value===false))!;
        target.nativeElement.querySelector('.p-dropdown-trigger').click();f.detectChanges();await f.whenStable();
        const option=[...f.nativeElement.querySelectorAll('.p-dropdown-item')].find((e:any)=>e.textContent.includes('نادرست')) as HTMLElement;
        option.click();f.detectChanges();await f.whenStable();
        expect((c.node as any).value).toBeFalse();
        c.disabled=true;f.detectChanges();
        for(const d of f.debugElement.queryAll(By.directive(Dropdown)))expect(d.componentInstance.disabled).toBeTrue();
        expect((c.node as any).value).toBeFalse();f.destroy();
    });
    it('searches Persian labels and technical codes, filters provenance and emits the registry identity', async () => {
        await TestBed.configureTestingModule({ imports: [VariableExplorerComponent] }).compileComponents();
        const f = TestBed.createComponent(VariableExplorerComponent),
            c = f.componentInstance;
        c.variables = [variable, external];
        f.detectChanges();
        let selected: any;
        c.selected.subscribe((v) => (selected = v));
        const search = f.nativeElement.querySelector('input') as HTMLInputElement;
        search.value = 'حقوق';
        search.dispatchEvent(new Event('input'));
        await f.whenStable();
        f.detectChanges();
        expect(f.nativeElement.textContent).toContain('قرارداد بیرونی این داده در دسترس نیست');
        expect(f.nativeElement.textContent).not.toContain('درج شماره قسط');
        (f.nativeElement.querySelector('button') as HTMLButtonElement).click();
        expect(selected).toBe(external);
        c.search = 'installment';
        f.detectChanges();
        expect(f.nativeElement.textContent).toContain('درج شماره قسط');
        c.origin = 'hr-payroll';
        f.detectChanges();
        expect(c.matches.length).toBe(0);
        f.destroy();
    });
    it('inserts a variable then wraps it with a supported operator without losing the original expression', async () => {
        await TestBed.configureTestingModule({ imports: [ExpressionEditorComponent] }).compileComponents();
        const f = TestBed.createComponent(ExpressionEditorComponent),
            c = f.componentInstance;
        c.variables = [variable];
        c.change('variable');
        f.detectChanges();
        const insert = [...f.nativeElement.querySelectorAll('button')].find((b: any) =>
            b.textContent.includes('درج شماره قسط'),
        ) as HTMLButtonElement;
        insert.click();
        f.detectChanges();
        expect(c.node).toEqual({ kind: 'variable', id: 'installmentNumber' });
        c.wrap();
        f.detectChanges();
        expect((c.node as any).left).toEqual({ kind: 'variable', id: 'installmentNumber' });
        const right = (c.node as any).right;
        right.value = '9007199254740993.00000001';
        right.unit = 'count';
        const readable = readableExpression(c.node, [variable]);
        expect(readable.replace(/[\u2066-\u2069]/g, '')).toContain('شماره قسط + 9007199254740993.00000001');
        expect(readable).toContain('\u2068شماره قسط\u2069');
        expect(readable).toContain('\u20689007199254740993.00000001\u2069');
        c.disabled = true;
        c.insert(external);
        expect((c.node as any).left.id).toBe(variable.id);
        f.destroy();
    });
    it('flags missing variables, malformed constants and unresolved pinned references without evaluating code', () => {
        expect(expressionInputs({ kind: 'variable', id: '' }, [variable], []).issues.length).toBeGreaterThan(0);
        expect(decimalInputValid('1e3')).toBeFalse();
        expect(decimalInputValid('')).toBeFalse();
        expect(decimalInputValid('1,000')).toBeFalse();
        expect(decimalInputValid('0.10000000000001')).toBeTrue();
        expect(decimalInputValid('eval(1)')).toBeFalse();
        expect(decimalInputValid('1'.repeat(4097))).toBeFalse();
        expect(
            expressionInputs({ kind: 'formula', id: 'unknown', revision: '2' }, [variable], []).issues.join(),
        ).toContain('نسخه دقیق');
        expect(unitLabel('money:unspecified')).toContain('تعیین نشده');
    });
    it('discovers variables through exact pinned dependencies, preserving unknown dependency blockers', () => {
        const definition: FormulaDefinition = {
            language: 'loan-ast-v1',
            purpose: 'total-loan',
            result: { type: 'decimal', unit: 'count' },
            expression: { kind: 'variable', id: variable.id },
        };
        const v: any = { id: 'ref', revision: '1', version: 1, definition };
        expect(expressionInputs({ kind: 'formula', id: 'ref', revision: '1' }, [variable], [v]).variables).toEqual([
            variable,
        ]);
        expect(
            expressionInputs({ kind: 'formula', id: 'ref', revision: '2' }, [variable], [v]).issues.length,
        ).toBeGreaterThan(0);
    });
});

describe('Saved formula simulation workflow', () => {
    let http: HttpTestingController, f: any, c: FormulaComponent;
    const id = '11111111-1111-4111-8111-111111111111';
    const definition: FormulaDefinition = {
        language: 'loan-ast-v1',
        purpose: 'total-loan',
        result: { type: 'decimal', unit: 'count' },
        expression: { kind: 'variable', id: variable.id },
    };
    const row: any = { id, version: 1, revision: '1', definition, financialExecution: false, lifecycle: 'draft' };
    const match = (s: string) => (r: any) => r.url.endsWith('/formula-definitions' + s);
    const load = () => {
        http.expectOne(match('/catalog')).flush({ purposes: ['total-loan'], variables: [variable, external] });
        http.expectOne(match('')).flush({ items: [row] });
    };
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [FormulaComponent, HttpClientTestingModule, RouterTestingModule],
        }).compileComponents();
        http = TestBed.inject(HttpTestingController);
        f = TestBed.createComponent(FormulaComponent);
        c = f.componentInstance;
        f.detectChanges();
        load();
        c.open(row);
        http.expectOne(match('/' + id)).flush(row);
        f.detectChanges();
    });
    afterEach(() => {
        f.destroy();
        http.verify();
    });
    it('shows only required synthetic inputs and blocks missing values without a request', () => {
        expect(f.nativeElement.querySelector('[aria-label="نمای خوانای عبارت"] p').getAttribute('dir')).toBe('ltr');
        const area = f.nativeElement.querySelector('[aria-label="آزمایش مصنوعی فرمول"]');
        expect(area.textContent).toContain('شماره قسط');
        expect(area.textContent).not.toContain('حقوق ثابت');
        c.run('preview');
        expect(c.error).toContain('مقدار خالی صفر نیست');
        http.expectNone((r) => r.method === 'POST');
    });
    it('sends exact strings and only referenced inputs, preserves simulation provenance and detects stale results', () => {
        c.inputs[variable.id] = '9007199254740993.00000001';
        c.inputs[external.id] = 'unrelated old value';
        c.run('preview');
        const r = http.expectOne(match('/' + id + '/preview'));
        expect(r.request.body).toEqual({
            expectedRevision: '1',
            inputs: { installmentNumber: { type: 'decimal', unit: 'count', value: '9007199254740993.00000001' } },
        });
        r.flush({
            preview: { result: { value: '9007199254740993.00000001', unit: 'count' } },
            formulaSnapshot: row,
            financialExecution: false,
        });
        load();
        f.detectChanges();
        expect(c.resultIsStale).toBeFalse();
        expect(f.nativeElement.textContent).toContain('نتیجه صرفاً آزمایشی');
        c.inputs[variable.id] = '2';
        expect(c.resultIsStale).toBeTrue();
    });
    it('rejects testing unsaved expressions and preserves local values on conflicts', () => {
        c.definition.expression = { kind: 'literal', type: 'decimal', unit: 'count', value: '7' };
        c.changed();
        c.run('preview');
        http.expectNone((r) => r.method === 'POST');
        expect(c.error).toContain('ابتدا تغییرات را ذخیره');
        c.save();
        const r = http.expectOne(match('/' + id + '/edit'));
        r.flush({}, { status: 409, statusText: 'Conflict' });
        expect((c.definition.expression as any).value).toBe('7');
        expect(c.edits?.dirty).toBeTrue();
    });
    it('never treats a recovered result for another version as current, even with equal inputs and revision', () => {
        c.inputs[variable.id] = '2';
        c.previewSignature = JSON.stringify(c.previewBody());
        c.output = {
            formulaSnapshot: { ...row, id: 'other-version' },
            preview: { result: { value: '2', unit: 'count' } },
        };
        expect(c.resultIsStale).toBeTrue();
    });
    it('explains server-blocked rounding without constructing a replacement calculation', () => {
        c.inputs[variable.id] = '1';
        c.run('preview');
        http.expectOne(match('/' + id + '/preview')).flush({
            preview: { status: 'BLOCKED', code: 'ROUNDING_APPROVAL_REQUIRED' },
            financialExecution: false,
        });
        load();
        f.detectChanges();
        expect(f.nativeElement.textContent).toContain('سیاست حدسی اعمال نمی‌شود');
        expect(c.result.preview.result).toBeUndefined();
    });
});

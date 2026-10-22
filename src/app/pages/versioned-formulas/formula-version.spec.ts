import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { FormulaComponent } from './formula.component';
import { FormulaReferenceSelectorComponent } from './formula-reference-selector.component';
import { formulaDifferences, historySnapshots } from './formula-version-presentation';
const literal = (value = '0.125') => ({ kind: 'literal', type: 'decimal', unit: 'scalar', value });
const definition = (expression: any = literal()): any => ({
    language: 'loan-ast-v1',
    purpose: 'total-loan',
    result: { type: 'decimal', unit: 'scalar' },
    expression,
});
const id = '11111111-1111-4111-8111-111111111111';
const row: any = {
    id,
    formulaId: id,
    version: 1,
    revision: '1',
    lifecycle: 'draft',
    definition: definition(),
    financialExecution: false,
};
const match = (s: string) => (r: any) => r.url.endsWith('/formula-definitions' + s);
describe('Deterministic formula version differences', () => {
    it('compares exact constants without numeric loss and detects variable/operator/reference changes', () => {
        const a = definition({
            kind: 'binary',
            op: '+',
            left: { kind: 'variable', id: 'A' },
            right: literal('9007199254740993.0001'),
        });
        const b = definition({
            kind: 'binary',
            op: '-',
            left: { kind: 'variable', id: 'B' },
            right: literal('9007199254740993.0002'),
        });
        const d = formulaDifferences(a, b);
        expect(d.map((x) => x.path)).toEqual(['expression.op', 'expression.left.id', 'expression.right.value']);
        expect(d[2].before).toBe('9007199254740993.0001');
        expect(
            formulaDifferences(
                definition({ kind: 'formula', id, revision: '1' }),
                definition({ kind: 'formula', id, revision: '2' }),
            )[0].path,
        ).toBe('expression.revision');
    });
    it('covers conditions, functions, purpose/type/unit and explicit unsupported fallback', () => {
        const a = definition({
            kind: 'if',
            condition: { kind: 'variable', id: 'condition' },
            then: { kind: 'function', name: 'abs', args: [literal('1')] },
            else: literal('2'),
        });
        const b = JSON.parse(JSON.stringify(a));
        b.expression.then.name = 'min';
        b.expression.else.value = '3';
        b.purpose = 'total-fee';
        b.result.unit = 'count';
        expect(formulaDifferences(a, b).map((x) => x.path)).toEqual([
            'purpose',
            'result.unit',
            'expression.then.name',
            'expression.else.value',
        ]);
        expect(
            formulaDifferences(definition({ kind: 'UNKNOWN' }), definition({ kind: 'OTHER' }))[0].unsupported,
        ).toBeTrue();
        expect(
            formulaDifferences(
                definition({ ...literal(), futureField: true }),
                definition({ ...literal(), futureField: true }),
            )[0].unsupported,
        ).toBeTrue();
        expect(
            formulaDifferences({ ...definition(), language: 'future' } as any, definition())[0].unsupported,
        ).toBeTrue();
        expect(formulaDifferences(a, JSON.parse(JSON.stringify(a)))).toEqual([]);
    });
    it('keeps immutable revisions separate even when version identity is identical', () => {
        expect(
            historySnapshots([
                { result: row },
                { result: { formulaSnapshot: { ...row, revision: '2' } } },
                { result: row },
            ]).map((x) => x.revision),
        ).toEqual(['1', '2']);
    });
});
describe('Formula workspace revision safety', () => {
    let f: any, c: FormulaComponent, http: HttpTestingController;
    const loaded = () => {
        http.expectOne(match('/catalog')).flush({ purposes: ['total-loan'], variables: [] });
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
        loaded();
        c.open(row);
        http.expectOne(match('/' + id)).flush(row);
        f.detectChanges();
    });
    afterEach(() => {
        f.destroy();
        http.verify();
    });
    it('opens history snapshots read-only and never sends mutations for historical save/validation', () => {
        c.history();
        http.expectOne(match('/' + id + '/history')).flush([
            { action: 'create', recordedAt: '2026-01-01T00:00:00Z', result: row },
        ]);
        c.viewHistory(row);
        f.detectChanges();
        expect(c.readOnly).toBeTrue();
        c.save();
        c.run('validate');
        http.expectNone((r) => r.method === 'POST');
        expect(c.definition).toEqual(row.definition);
    });
    it('compares persisted snapshots while preserving unrelated local input', () => {
        const other = { ...row, id: 'other', version: 2, definition: definition(literal('0.25')) };
        c.items = [other];
        c.comparisonKey = 'other@1';
        c.definition.expression = literal('7') as any;
        c.changed();
        c.compareSnapshots();
        expect(c.differences[0].before).toBe('0.25');
        expect(c.differences[0].after).toBe('0.125');
        expect((c.definition.expression as any).value).toBe('7');
        http.expectNone((r) => r.method === 'POST');
    });
    it('cancels version and purpose switching without any read or draft replacement', async () => {
        (c.definition.expression as any).value = '7';
        c.changed();
        c.open(row);
        const stay = document.querySelector('dialog button') as HTMLButtonElement;
        expect(stay).toBeTruthy();
        stay.click();
        await f.whenStable();
        expect((c.definition.expression as any).value).toBe('7');
        http.expectNone(match('/' + id));
    });
    it('cancels a new-draft purpose switch while retaining its expression', async () => {
        c.newDraft(true);
        (c.definition.expression as any).value = '7';
        c.changed();
        c.changePurpose('total-fee');
        (document.querySelector('dialog button') as HTMLButtonElement).click();
        await f.whenStable();
        expect(c.definition.purpose).toBe('total-loan');
        expect((c.definition.expression as any).value).toBe('7');
        http.expectNone((r) => r.method === 'POST');
    });
    it('inspects concurrent state without overwriting then explicitly reapplies retained input under new CAS', () => {
        (c.definition.expression as any).value = '7';
        c.changed();
        c.save();
        http.expectOne(match('/' + id + '/edit')).flush({}, { status: 409, statusText: 'Conflict' });
        const remote = { ...row, revision: '2', definition: definition(literal('9')) };
        c.inspectServer();
        http.expectOne(match('/' + id)).flush(remote);
        expect((c.definition.expression as any).value).toBe('7');
        expect(c.selected!.revision).toBe('1');
        c.reloadRemote(true);
        expect(c.selected!.revision).toBe('2');
        expect((c.localRecovery!.expression as any).value).toBe('7');
        c.reapplyExpression();
        c.save();
        const r = http.expectOne(match('/' + id + '/edit'));
        expect(r.request.body.expectedRevision).toBe('2');
        r.flush({ ...remote, revision: '3', definition: definition(literal('7')) });
        loaded();
    });
    it('ignores late history for a different active version and handles denied history as unavailable', () => {
        c.history();
        c.selected = { ...row, id: 'different' };
        http.expectOne(match('/' + id + '/history')).flush([{ result: row }]);
        expect(c.events).toEqual([]);
        c.selected = row;
        c.history();
        http.expectOne(match('/' + id + '/history')).flush({}, { status: 403, statusText: 'Forbidden' });
        expect(c.historyError).toBeTruthy();
        expect(c.events).toEqual([]);
    });
    it('recovers unknown outcome without a new operation or overwriting current local edits', () => {
        c.recoveryKey = id;
        (c.definition.expression as any).value = '7';
        c.changed();
        c.recover();
        http.expectOne(match('/operations/' + id)).flush({ ...row, revision: '2' });
        expect((c.definition.expression as any).value).toBe('7');
        expect(c.recoveredVersion!.revision).toBe('2');
        http.expectNone((r) => r.method === 'POST');
    });
});
describe('Historical route resume', () => {
    it('restores only the exact authorized historical snapshot and never substitutes the newer head', async () => {
        await TestBed.configureTestingModule({
            imports: [FormulaComponent, HttpClientTestingModule, RouterTestingModule],
            providers: [
                {
                    provide: ActivatedRoute,
                    useValue: { snapshot: { queryParamMap: convertToParamMap({ formula: id, revision: '1' }) } },
                },
            ],
        }).compileComponents();
        const http = TestBed.inject(HttpTestingController),
            f = TestBed.createComponent(FormulaComponent);
        f.detectChanges();
        http.expectOne(match('/catalog')).flush({ purposes: ['total-loan'], variables: [] });
        http.expectOne(match('')).flush({ items: [{ ...row, revision: '2' }] });
        http.expectOne(match('/' + id + '/history')).flush([{ result: row }]);
        f.detectChanges();
        expect(f.componentInstance.readOnly).toBeTrue();
        expect(f.componentInstance.selected!.revision).toBe('1');
        http.expectNone(match('/' + id));
        f.destroy();
        http.verify();
    });
});
describe('Exact formula reference lookup', () => {
    it('resolves an existing old revision from authorized history without silently upgrading the reference', async () => {
        await TestBed.configureTestingModule({
            imports: [FormulaReferenceSelectorComponent, HttpClientTestingModule],
        }).compileComponents();
        const http = TestBed.inject(HttpTestingController),
            f = TestBed.createComponent(FormulaReferenceSelectorComponent),
            c = f.componentInstance;
        c.id = id;
        c.revision = '1';
        c.versions = [{ ...row, revision: '2' }];
        f.detectChanges();
        expect(c.resolved).toBeFalse();
        let emitted: any;
        c.reference.subscribe((v) => (emitted = v));
        c.inspect();
        http.expectOne(match('/' + id + '/history')).flush([{ result: row }]);
        expect(c.resolved).toBeTrue();
        expect(c.revision).toBe('1');
        expect(emitted).toBeUndefined();
        c.choose(id + '@2');
        expect(emitted).toEqual({ id, revision: '2' });
        f.destroy();
        http.verify();
    });
});

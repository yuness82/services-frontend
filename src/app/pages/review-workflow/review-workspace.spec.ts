import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReviewComponent } from './review.component';
import { ReviewCase } from './review.client';
import { reviewDifferences, policyValues, currentEvidence } from './review-presentation';
const id = '11111111-1111-4111-8111-111111111111',
    other = '22222222-2222-4222-8222-222222222222';
const literal = (value: string) => ({ kind: 'literal', type: 'decimal', unit: 'scalar', value });
const row: ReviewCase = {
    id,
    revision: '4',
    state: 'UNDER_REVIEW',
    target: { type: 'formula', versionId: id, revision: '2' },
    targetId: id,
    sourceSnapshot: {
        version: 2,
        definition: {
            language: 'loan-ast-v1',
            purpose: 'total-loan',
            result: { type: 'decimal', unit: 'scalar' },
            expression: literal('0.25'),
        },
        graph: { variables: [], references: [] },
    },
    contentFingerprint: 'b'.repeat(64),
    authorRef: 'fixture-author',
    reviewerRef: 'fixture-reviewer',
    generation: 2,
    lastEventId: id,
    formallyApproved: false,
    financiallyActive: false,
};
const event = (action = 'comment', r: any = row) => ({
    id: other,
    revision: '3',
    actorRef: 'fixture-reviewer',
    action,
    payload: { comment: 'اصلاح لازم است' },
    result: r,
    recordedAt: '2026-01-01T12:00:00Z',
});
describe('C3 readable review workspace', () => {
    let f: ComponentFixture<ReviewComponent>, http: HttpTestingController, c: ReviewComponent;
    const req = (suffix: string) => http.expectOne((r) => r.url.endsWith('/review-cases' + suffix));
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [NoopAnimationsModule, ReviewComponent, HttpClientTestingModule, RouterTestingModule],
        }).compileComponents();
        http = TestBed.inject(HttpTestingController);
        f = TestBed.createComponent(ReviewComponent);
        c = f.componentInstance;
        f.detectChanges();
        req('').flush({ items: [row], hasMore: false });
        f.detectChanges();
    });
    afterEach(() => {
        f.destroy();
        http.verify();
    });
    it('filters only the received page and never sends invented server filters', () => {
        c.filterType = 'policy';
        f.detectChanges();
        expect(c.visibleItems.length).toBe(0);
        expect(f.nativeElement.textContent).toContain('جستجوی سراسری');
        http.expectNone((r) => r.method === 'GET');
    });
    it('keeps technical errors, approval requirements and external gaps distinct without hiding stored findings', () => {
        c.selected = {
            ...row,
            diagnostics: {
                findings: [
                    { severity: 'ERROR' },
                    { severity: 'APPROVAL_REQUIRED' },
                    { severity: 'EXTERNAL_DEPENDENCY' },
                ],
            },
        };
        c.findingFilter = 'APPROVAL_REQUIRED';
        expect(c.visibleFindings.length).toBe(1);
        expect(c.findings.length).toBe(3);
        c.findingFilter = 'EXTERNAL_DEPENDENCY';
        expect(c.visibleFindings[0].severity).toBe('EXTERNAL_DEPENDENCY');
    });
    it('renders a readable worklist without primary UUID or AST', () => {
        const list = f.nativeElement.querySelector('aja-dynamic-table');
        expect(list.textContent).toContain('مبلغ کل وام');
        expect(list.textContent).not.toContain(id);
        expect(list.textContent).not.toContain('literal');
    });
    it('requires explicit confirmation for a correction and keeps CAS/idempotency', () => {
        c.selected = structuredClone(row);
        c.comment = 'اصلاح شرح';
        c.ask('request-changes');
        http.expectNone((r) => r.method === 'POST');
        c.confirmAction();
        const q = req('/' + id + '/request-changes');
        expect(q.request.body).toEqual({ expectedRevision: '4', comment: 'اصلاح شرح' });
        expect(q.request.headers.get('Idempotency-Key')).toBeTruthy();
        q.flush({ ...row, state: 'CHANGES_REQUESTED', revision: '5' });
        req('/' + id + '/history').flush([event('request-changes')]);
        req('').flush({ items: [row], hasMore: false });
        expect(c.comment).toBe('');
        expect(c.selected!.formallyApproved).toBeFalse();
    });
    it('cancelling a dirty case switch preserves comment and original selection', async () => {
        c.selected = structuredClone(row);
        c.comment = 'محلی';
        c.edits!.mark('comment');
        c.open(other);
        http.expectNone((r) => r.url.endsWith('/' + other));
        (document.querySelector('dialog button') as HTMLButtonElement).click();
        await Promise.resolve();
        expect(c.selected?.id).toBe(id);
        expect(c.comment).toBe('محلی');
        expect(c.edits!.dirty).toBeTrue();
    });
    it('preserves local comments after CAS and inspects the server without replacement', () => {
        c.selected = structuredClone(row);
        c.comment = 'متن محلی';
        c.edits!.mark('comment');
        c.run('comment', { comment: c.comment });
        req('/' + id + '/comment').flush({}, { status: 409, statusText: 'Conflict' });
        expect(c.conflict).toBeTrue();
        expect(c.comment).toBe('متن محلی');
        c.inspectServer();
        req('/' + id).flush({ ...row, revision: '5' });
        expect(c.selected!.revision).toBe('4');
        c.acceptRemote();
        req('/' + id + '/history').flush([event()]);
        expect(c.selected!.revision).toBe('5');
        expect(c.comment).toBe('متن محلی');
        expect(c.edits!.dirty).toBeTrue();
    });
    it('freezes a failed command and never replaces another active case on recovery', () => {
        c.selected = structuredClone(row);
        c.comment = 'نظر';
        c.run('comment', { comment: c.comment });
        const q = req('/' + id + '/comment'),
            key = q.request.headers.get('Idempotency-Key');
        q.flush({}, { status: 503, statusText: 'Unavailable' });
        expect(c.pending!.body['comment']).toBe('نظر');
        c.comment = 'ورودی جدید';
        expect(c.pending!.body['comment']).toBe('نظر');
        c.recover();
        req('/operations/' + key).flush({ ...row, id: other });
        expect(c.selected!.id).toBe(id);
        expect(c.comment).toBe('ورودی جدید');
        expect(c.recovered!.id).toBe(other);
        expect(c.pending).toBeNull();
    });
    it('keeps old evidence historical when the generation/fingerprint changes', () => {
        const e = event('golden', { ...row, generation: 1 });
        expect(currentEvidence(e, row)).toBeFalse();
        c.selected = row;
        c.events = [e];
        expect(c.isCurrent(e)).toBeFalse();
    });
    it('compares immutable submissions and excludes unsaved local input', () => {
        c.selected = structuredClone(row);
        const old = { ...structuredClone(row), generation: 1, contentFingerprint: 'a'.repeat(64) };
        old.sourceSnapshot.definition.expression = literal('0.125');
        c.events = [event('submit', old)];
        c.comparisonId = other;
        c.comment = 'ویرایش ذخیره نشده';
        expect(c.differences[0].before).toBe('0.125');
        expect(c.differences[0].after).toBe('0.25');
        expect(c.selected!.sourceSnapshot.definition.expression.value).toBe('0.25');
    });
    it('preserves exact-decimal strings and distinguishes null/missing policy transitions', () => {
        const changes = reviewDifferences(
            { configuration: { fixedAmount: { value: '9007199254740993.01', unit: 'scalar' }, maximumMonths: null } },
            { configuration: { fixedAmount: { value: '9007199254740993.02', unit: 'scalar' } } },
            'policy',
        );
        expect(changes[0].before).toContain('9007199254740993.01');
        expect(changes[1].before).toBe('تهی');
        expect(changes[1].after).toBe('تعریف نشده');
        expect(policyValues({ configuration: { supervisorApproval: false } })[0].value).toBe('خیر');
    });
    it('clears protected details on a denied read', () => {
        c.selected = row;
        c.open(other);
        req('/' + other).flush({}, { status: 403, statusText: 'Forbidden' });
        expect(c.selected).toBeNull();
        expect(c.events).toEqual([]);
        expect(c.error).not.toContain(other);
    });
    it('ignores late history from a different case', () => {
        c.selected = row;
        c.history();
        c.selected = { ...row, id: other };
        req('/' + id + '/history').flush([event()]);
        expect(c.events).toEqual([]);
    });
    it('restricts resubmission choices to the same immutable version identity', () => {
        c.selected = { ...row, target: { ...row.target, type: 'policy' } };
        c.versions = [
            { id, revision: '3', label: 'قانون' },
            { id: other, revision: '7', label: 'قانون دیگر' },
        ];
        expect(c.matchingVersions.length).toBe(1);
        expect(c.matchingVersions[0].id).toBe(id);
        expect(c.canResubmit).toBeTrue();
    });
    it('does not replace an active review through the create form', () => {
        c.selected = structuredClone(row);
        c.comment = 'متن مربوط به پرونده فعلی';
        c.create();
        http.expectNone((r) => r.method === 'POST');
        expect(c.selected.id).toBe(id);
        expect(c.comment).toBe('متن مربوط به پرونده فعلی');
        c.closeCase();
        expect(c.selected).toBeNull();
        expect(c.comment).toBe('');
    });
    it('resubmits only the explicitly selected revision of the original source, independent of the new-case form', () => {
        c.selected = { ...structuredClone(row), target: { ...row.target, type: 'policy' } };
        c.targetType = 'formula';
        c.versions = [{ id, revision: '5', label: 'قانون' }];
        c.versionId = id;
        c.evaluationDate = '2026-01-01';
        c.resubmit();
        const q = req('/' + id + '/resubmit');
        expect(q.request.body.target).toEqual({ type: 'policy', versionId: id, revision: '5' });
        expect(q.request.body.expectedRevision).toBe('4');
        q.flush({}, { status: 409, statusText: 'Conflict' });
        expect(c.conflict).toBeTrue();
        expect(c.versionId).toBe(id);
    });
});

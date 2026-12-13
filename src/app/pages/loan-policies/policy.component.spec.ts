import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { PolicyComponent } from './policy.component';
import { POLICY_UI_CATALOG, policyNode, nodeIssues, PolicyValueComponent } from './policy-value.component';
import { policyDiff } from './policy.component';
describe('RTL policy draft management', () => {
    let fixture: ComponentFixture<PolicyComponent>, http: HttpTestingController;
    const id = '11111111-1111-4111-8111-111111111111';
    const row = {
        id,
        loanTypeId: id,
        policyId: id,
        version: 1,
        revision: '1',
        lifecycle: 'draft',
        effectiveFrom: '2026-01-01',
        effectiveTo: '2026-12-31',
        configuration: { fixedAmount: { value: '999999999999999999.0001', unit: 'explicit-unit' } },
        sourceVersionId: null,
    };
    const page = (items: any[] = []) => ({ items, hasMore: false });
    const match = (suffix: string) => (r: { url: string }) => r.url.endsWith('/loan-policies' + suffix);
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PolicyComponent, HttpClientTestingModule, RouterTestingModule],
        }).compileComponents();
        http = TestBed.inject(HttpTestingController);
        fixture = TestBed.createComponent(PolicyComponent);
        fixture.detectChanges();
        http.expectOne(match('/fields')).flush({
            fields: [{ key: 'fixedAmount', label: 'مبلغ ثابت', line: 128, shape: 'decimal' }],
            activationGates: ['Q02', 'Q07'],
        });
        http.expectOne((r) => r.url.endsWith('/loan-catalog/types')).flush(
            page([{ id, code: 'T', title: 'نوع', active: true, revision: '1' }]),
        );
        http.expectOne(match('')).flush(page([row]));
    });
    afterEach(() => {
        fixture.destroy();
        http.verify();
    });
    function draft() {
        const c = fixture.componentInstance;
        c.loanTypeId = id;
        c.newDraft();
        c.effectiveFrom = row.effectiveFrom;
        c.effectiveTo = row.effectiveTo;
        c.fieldKey = 'fixedAmount';
        c.addField();
        c.editors[0].raw = '999999999999999999.0001';
        c.editors[0].unit = 'explicit-unit';
        return c;
    }
    it('renders RTL and explicitly blocked activation without production mocks', () => {
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('انتشار و اجرای مالی مسدود');
        http.expectNone((r) => r.url.includes('activate'));
    });
    it('creates a draft with exact decimal, explicit unit and durable operation identity', () => {
        const c = draft();
        c.save(true);
        const r = http.expectOne(match(''));
        expect(r.request.method).toBe('POST');
        expect(r.request.body.configuration).toEqual(row.configuration);
        expect(r.request.body.actor).toBeUndefined();
        expect(r.request.body.lifecycle).toBeUndefined();
        expect(r.request.headers.get('Idempotency-Key')).toBeTruthy();
        r.flush(row);
        http.expectOne(match('')).flush(page([row]));
        expect(c.success).toContain('اجرای مالی مجاز نیست');
    });
    it('rejects incomplete form locally without a request', () => {
        draft().save(false);
        http.expectNone((r) => r.method === 'POST');
        expect(fixture.componentInstance.error).toContain('بررسی');
    });
    it('edits with expected revision and handles cross-device conflicts explicitly', () => {
        const c = fixture.componentInstance;
        c.open(row as any);
        http.expectOne(match('/' + id)).flush(row);
        c.save(true);
        const r = http.expectOne(match('/' + id));
        expect(r.request.method).toBe('PATCH');
        expect(r.request.body.expectedRevision).toBe('1');
        r.flush({ message: 'نسخه تغییر کرده است' }, { status: 409, statusText: 'Conflict' });
        expect(c.pending).toBeNull();
        expect(c.editing).toBeTrue();
        expect(c.conflict).toBeTrue();
        expect(c.editors[0].raw).toBe(row.configuration.fixedAmount.value);
        expect(c.error).toContain('دستگاه دیگر');
    });
    it('copies exact source into a new draft without PATCHing source', () => {
        const c = fixture.componentInstance;
        c.open(row as any, true);
        http.expectOne(match('/' + id)).flush(row);
        c.save(true);
        const r = http.expectOne(match('/' + id + '/copies'));
        expect(r.request.method).toBe('POST');
        expect(r.request.body.configuration).toEqual(row.configuration);
        expect(r.request.body.expectedRevision).toBeUndefined();
        r.flush({ ...row, id: '22222222-2222-4222-8222-222222222222', version: 2 });
        http.expectOne(match('')).flush(page());
        http.expectNone((q) => q.method === 'PATCH');
    });
    it('retains exact payload and key after timeout; retry never starts a second operation', () => {
        const c = draft();
        c.save(true);
        const r = http.expectOne(match(''));
        const body = r.request.body,
            key = r.request.headers.get('Idempotency-Key');
        r.flush({}, { status: 503, statusText: 'Unavailable' });
        c.effectiveTo = '2027-01-01';
        c.save(true);
        http.expectNone(match(''));
        c.sendPending();
        const retry = http.expectOne(match(''));
        expect(retry.request.body).toEqual(body);
        expect(retry.request.headers.get('Idempotency-Key')).toBe(key);
        retry.flush(row);
        http.expectOne(match('')).flush(page());
    });
    it('recovers uncertain outcome through read without creating another draft', () => {
        const c = draft();
        c.save(true);
        http.expectOne(match('')).flush({}, { status: 503, statusText: 'Unavailable' });
        const key = c.pending!.key;
        c.recover();
        const r = http.expectOne(match('/operations/' + key));
        expect(r.request.method).toBe('GET');
        r.flush(row);
        http.expectOne(match('')).flush(page([row]));
        expect(c.pending).toBeNull();
        http.expectNone((q) => q.method === 'POST');
    });
    it('displays immutable before/after history for comparison', () => {
        fixture.componentInstance.showHistory(row as any);
        http.expectOne(match('/' + id + '/history')).flush([
            {
                actorRef: 'fixture',
                action: 'edit',
                before: { revision: '1' },
                after: { revision: '2' },
                recordedAt: 'fixture-time',
            },
        ]);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('مقایسه تغییرات محفوظ');
        expect(fixture.nativeElement.querySelectorAll('pre').length).toBe(2);
    });
    it('makes every catalog field discoverable in exactly one rendered section', () => {
        const c = fixture.componentInstance;
        c.fields = POLICY_UI_CATALOG.fields;
        c.loanTypeId = id;
        c.newDraft();
        fixture.detectChanges();
        const seen: string[] = [];
        for (const section of POLICY_UI_CATALOG.sections) {
            c.changeSection(section.id);
            fixture.detectChanges();
            seen.push(
                ...Array.from(fixture.nativeElement.querySelectorAll('[data-policy-key]')).map((n: any) =>
                    n.getAttribute('data-policy-key'),
                ),
            );
        }
        expect(new Set(seen).size).toBe(c.fields.length);
        expect(seen.length).toBe(c.fields.length);
        expect(new Set(c.fields.map((f) => f.key)).size).toBe(c.fields.length);
        for (const f of c.fields) {
            expect(c.meta(f)?.requirement).toBeTruthy();
            expect(c.meta(f)?.readWriteSupport).toBe('STRUCTURED_DRAFT_CONTROLS');
            c.parameterSearch = f.label;
            expect(c.searchResults.some((x) => x.key === f.key)).toBeTrue();
            c.gotoField(f.key);
            expect(c.section).toBe(c.meta(f)!.section);
        }
    });
    it('renders structured read/write controls and round-trips every actual field shape without JSON entry',()=>{
        const c=fixture.componentInstance;c.fields=POLICY_UI_CATALOG.fields;c.loanTypeId=id;c.newDraft();fixture.detectChanges();
        const reference={id:'synthetic-reference',revision:'1'},money={value:'9007199254740993.0000001',unit:'synthetic-unit'};
        const samples:Record<string,any>={integer:12,boolean:false,text:'عنوان مصنوعی',decimal:money,reference,refs:[id],components:['principal'],months:[{month:1,deductOverdue:false}],tiers:[{from:'0.00',to:'999999999999999999.0001',amountUnit:'synthetic-unit',rate:'0.00001',rateUnit:'synthetic-rate'}],limits:[{subjectRef:'synthetic-group',maximumAge:'60',maximumServiceYears:'30'}],periods:[{months:12,growthRate:money,formulas:[{purpose:'first-principal',reference}]}],guarantors:[{ageFrom:'20',ageTo:'60',serviceFrom:'0',serviceTo:'30',count:1}],accounting:[{purposeRef:'synthetic-purpose',accountRef:'synthetic-account',component:'principal',yearRef:'synthetic-year'}],documents:[{documentTypeRef:'synthetic-document',required:false}],formulas:[{purpose:'repayment-capacity',reference}]};
        const visited:string[]=[];
        for(const field of c.fields){c.editors=[];c.addField(field.key);const value=field.shape.includes('|')?field.shape.split('|')[0]:samples[field.shape];expect(value).withContext(field.key).toBeDefined();c.update(c.editor(field.key)!,JSON.parse(JSON.stringify(value)));c.changeSection(c.meta(field)!.section);fixture.detectChanges();const card=fixture.nativeElement.querySelector('[data-policy-key="'+field.key+'"]');expect(card.querySelectorAll('input,select').length).withContext(field.key).toBeGreaterThan(0);expect(card.querySelector('textarea')).toBeNull();expect(c.value(c.editor(field.key)!)).withContext(field.key).toEqual(value);expect(nodeIssues(policyNode(field.shape),value)).withContext(field.key).toEqual([]);visited.push(field.key);}
        expect(new Set(visited).size).toBe(POLICY_UI_CATALOG.fields.length);http.expectNone(q=>q.method==='POST'||q.method==='PATCH');
    });
    it('saves all hydrated sections and exact decimals, never just visible controls', () => {
        const c = fixture.componentInstance;
        c.fields = POLICY_UI_CATALOG.fields;
        const configuration = {
            ...row.configuration,
            supervisorApproval: false,
            documents: [{ documentTypeRef: 'fixture-doc', required: true }],
            pauseMonths: [{ month: 1, deductOverdue: false }],
            periods: [
                { months: 12, growthRate: { value: '0.0000000000000000001', unit: 'fixture-rate' }, formulas: [] },
            ],
        };
        c.open(row as any);
        http.expectOne(match('/' + id)).flush({ ...row, configuration });
        c.changeSection('guarantors');
        c.save(true);
        const request = http.expectOne(match('/' + id));
        expect(request.request.body.configuration).toEqual(configuration);
        expect(request.request.body.effectiveFrom).toBe('2026-01-01');
        expect(request.request.body.effectiveTo).toBe('2026-12-31');
        request.flush({ ...row, revision: '2', configuration });
        http.expectOne(match('')).flush(page());
    });
    it('preserves local input and compares the server version without blind conflict retry', () => {
        const c = fixture.componentInstance;
        c.open(row as any);
        http.expectOne(match('/' + id)).flush(row);
        c.update(c.editors[0], { value: '9007199254740993.000100', unit: 'exact' });
        c.save(true);
        http.expectOne(match('/' + id)).flush({}, { status: 409, statusText: 'Conflict' });
        c.inspectConflict();
        http.expectOne(match('/' + id)).flush({
            ...row,
            revision: '2',
            configuration: { fixedAmount: { value: '5', unit: 'exact' } },
        });
        expect(c.editors[0].raw).toBe('9007199254740993.000100');
        expect(c.remote!.revision).toBe('2');
        expect(c.selected!.revision).toBe('1');
        c.save(true);
        http.expectNone((q) => q.method === 'PATCH');
        expect(c.conflictChanges.length).toBe(1);
    });
    it('requires explicit reload and per-field reapplication after inspecting a conflicting server revision', async () => {
        const c = fixture.componentInstance;
        c.open(row as any);
        http.expectOne(match('/' + id)).flush(row);
        fixture.detectChanges();
        c.update(c.editors[0], { value: '15.0001', unit: 'local-unit' });
        c.remote = {
            ...row,
            revision: '2',
            configuration: { fixedAmount: { value: '20.00', unit: 'server-unit' } },
        } as any;
        c.conflict = true;
        c.reloadRemote();
        expect(document.querySelector('dialog')).toBeTruthy();
        (document.querySelector('dialog button:last-of-type') as HTMLButtonElement).click();
        await fixture.whenStable();
        expect(c.selected!.revision).toBe('2');
        expect(c.editors[0].raw).toBe('20.00');
        expect(c.reconciliation[0].after).toEqual({ value: '15.0001', unit: 'local-unit' });
        expect(c.dirty).toBeFalse();
        c.applyPrevious(c.reconciliation[0]);
        expect(c.editors[0].raw).toBe('15.0001');
        expect(c.dirty).toBeTrue();
        expect(c.selected!.revision).toBe('2');
        http.expectNone((q) => q.method === 'PATCH');
    });
    it('keeps section values and guards switching versions and closing dirty forms', async () => {
        const c = draft();
        fixture.detectChanges();
        c.changeSection('amount');
        fixture.detectChanges();
        expect(c.editors[0].raw).toBe(row.configuration.fixedAmount.value);
        c.open(row as any);
        http.expectNone(match('/' + id));
        expect(document.querySelector('dialog')).toBeTruthy();
        (document.querySelector('dialog button') as HTMLButtonElement).click();
        await fixture.whenStable();
        expect(c.dirty).toBeTrue();
        c.close();
        expect(document.querySelector('dialog')).toBeTruthy();
        (document.querySelector('dialog button') as HTMLButtonElement).click();
        await fixture.whenStable();
        expect(c.editing).toBeTrue();
    });
    it('distinguishes explicit null, omitted fields, empty arrays and false values', () => {
        const c = fixture.componentInstance;
        c.open(row as any);
        http.expectOne(match('/' + id)).flush({ ...row, configuration: { fixedAmount: null } });
        expect(c.value(c.editors[0])).toBeNull();
        c.save(true);
        http.expectNone((q) => q.method === 'PATCH');
        expect(c.localIssues.length).toBeGreaterThan(0);
        expect(c.display(null)).not.toBe(c.display(undefined));
        expect(policyDiff({ a: null, b: false, c: [] }, { b: false, c: [] })[0].before).toBeNull();
        expect(policyDiff({ a: { unit: 'x', value: '1' } }, { a: { value: '1', unit: 'x' } }).length).toBe(0);
    });
    it('keeps published snapshots read-only and never sends an activation operation', () => {
        const c = fixture.componentInstance;
        c.open(row as any);
        http.expectOne(match('/' + id)).flush({ ...row, lifecycle: 'published' });
        c.save(true);
        http.expectNone((q) => q.method === 'PATCH' || q.url.includes('activate') || q.url.includes('publish'));
        expect(c.readonly).toBeTrue();
    });
    it('validates only pinned saved snapshots and separates approval/external findings', () => {
        const c = fixture.componentInstance;
        c.open(row as any);
        http.expectOne(match('/' + id)).flush(row);
        c.evaluationDate = '2026-10-20';
        c.validate();
        const request = http.expectOne((q) => q.url.endsWith('/loan-policy-reviews/' + id + '/validate'));
        expect(request.request.body).toEqual({ expectedRevision: '1', evaluationDate: '2026-10-20' });
        request.flush({
            reviewId: id,
            kind: 'validate',
            findings: [
                {
                    parameter: 'fixedAmount',
                    severity: 'APPROVAL_REQUIRED',
                    message: 'فرمول و گردکردن تصویب نشده',
                    requirement: 'R6.3.07',
                },
            ],
        });
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('تصمیم مرجع بانکی لازم است');
        expect(c.findings[0].severity).toBe('APPROVAL_REQUIRED');
        c.gotoField('configuration.fixedAmount.value');
        expect(c.section).toBe('amount');
    });
    it('blocks validation on unsaved values and maps server structure errors to fields', () => {
        const c = draft();
        c.selected = row as any;
        c.evaluationDate = '2026-10-20';
        c.validate();
        http.expectNone((q) => q.url.includes('loan-policy-reviews'));
        c.save(true);
        http.expectOne(match('/' + id)).flush(
            { path: 'configuration.fixedAmount', code: 'POLICY_STRUCTURE' },
            { status: 400, statusText: 'Invalid' },
        );
        expect(c.editing).toBeTrue();
        expect(c.serverIssue?.parameter).toBe('configuration.fixedAmount');
        expect(c.editors[0].raw).toBe(row.configuration.fixedAmount.value);
    });
    it('recovers a timed-out validation without a new review operation', () => {
        const c = fixture.componentInstance;
        c.selected = row as any;
        c.evaluationDate = '2026-10-20';
        c.validate();
        const r = http.expectOne((q) => q.url.endsWith('/validate')),
            key = r.request.headers.get('Idempotency-Key');
        r.flush({}, { status: 503, statusText: 'Unknown' });
        c.recoverReview();
        http.expectOne((q) => q.url.endsWith('/loan-policy-reviews/operations/' + key)).flush({
            reviewId: id,
            kind: 'validate',
            findings: [],
        });
        expect(c.reviewPending).toBeNull();
        http.expectNone((q) => q.method === 'POST');
    });
    it('recovers a previous session result without changing dirty input or creating another version', () => {
        const c = draft();
        c.recoveryKey = '22222222-2222-4222-8222-222222222222';
        c.recoverPrevious();
        http.expectOne(match('/operations/' + c.recoveryKey)).flush({ ...row, revision: '2' });
        expect(c.recovered!.revision).toBe('2');
        expect(c.editor('fixedAmount')!.raw).toBe(row.configuration.fixedAmount.value);
        expect(c.dirty).toBeTrue();
        expect(c.selected).toBeNull();
        http.expectNone((q) => q.method === 'POST' || q.method === 'PATCH');
    });
    it('presents enum comparisons in Persian without translating arbitrary text or losing monetary digits', () => {
        const c = fixture.componentInstance;
        expect(c.displayParameter('disbursementMode', 'single')).toBe('تک‌مرحله‌ای');
        expect(c.displayParameter('installmentCardHeader', 'single')).toBe('single');
        expect(c.displayParameter('fixedAmount', { value: '9007199254740993.0001', unit: 'explicit' })).toContain(
            '9007199254740993.0001',
        );
    });
    it('shows empty and denied results without fallback rows', () => {
        const c = fixture.componentInstance;
        c.load(0);
        http.expectOne(match('')).flush(page());
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('نسخه‌ای یافت نشد');
        c.load(0);
        http.expectOne(match('')).flush({ message: 'دسترسی مجاز نیست' }, { status: 403, statusText: 'Forbidden' });
        expect(c.items).toEqual([]);
        expect(c.error).toBeTruthy();
    });
});
describe('Structured policy value controls', () => {
    it('rejects incomplete values without treating blanks as zero or converting exact decimals', () => {
        expect(nodeIssues(policyNode('integer'), '').length).toBe(1);
        expect(nodeIssues(policyNode('boolean'), false)).toEqual([]);
        expect(nodeIssues(policyNode('decimal'), { value: '-0.000', unit: 'explicit' })).toEqual([]);
        expect(
            nodeIssues(policyNode('periods'), [{ months: 0, growthRate: { value: '0', unit: 'rate' }, formulas: [] }])
                .length,
        ).toBeGreaterThan(0);
        expect(
            nodeIssues(policyNode('periods'), [
                {
                    months: 12,
                    durationFormula: { id: 'x', revision: '1' },
                    growthRate: { value: '0', unit: 'rate' },
                    formulas: [],
                },
            ]).length,
        ).toBeGreaterThan(0);
        expect(nodeIssues(policyNode('decimal'), { value: '9007199254740993.00000001', unit: 'test' })).toEqual([]);
        expect(nodeIssues(policyNode('decimal'), { value: 1.1, unit: 'test' }).length).toBeGreaterThan(0);
        expect(nodeIssues(policyNode('reference'), { id: 'x', revision: '1', unknown: true }).length).toBeGreaterThan(
            0,
        );
    });
    it('retains control identity and keyboard focus across nested edits', async () => {
        await TestBed.configureTestingModule({ imports: [PolicyValueComponent] }).compileComponents();
        const f = TestBed.createComponent(PolicyValueComponent);
        f.componentInstance.node = policyNode('decimal');
        f.componentInstance.path = 'money';
        f.componentInstance.value = { value: '1.00', unit: 'explicit' };
        f.componentInstance.valueChange.subscribe((v) => (f.componentInstance.value = v));
        f.detectChanges();
        const input = f.nativeElement.querySelector('#money-value') as HTMLInputElement;
        input.focus();
        input.value = '1.001';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        f.detectChanges();
        expect(f.nativeElement.querySelector('#money-value')).toBe(input);
        expect(document.activeElement).toBe(input);
        expect(f.componentInstance.value.value).toBe('1.001');
        f.destroy();
    });
});

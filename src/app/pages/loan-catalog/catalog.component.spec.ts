import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { CatalogComponent } from './catalog.component';
import { By } from '@angular/platform-browser';
import { DynamicFilterComponent } from '../../components/dynamic-filter/dynamic-filter.component';
describe('Loan catalog administrative RTL forms and typed HTTP', () => {
    let fixture: ComponentFixture<CatalogComponent>, http: HttpTestingController, data: BehaviorSubject<any>;
    const id = '11111111-1111-4111-8111-111111111111';
    const group = { id, code: 'G', title: 'گروه', active: true, revision: '1', hasTypes: false };
    const match = (kind: string) => (r: { url: string }) => r.url.endsWith('/loan-catalog/' + kind);
    const page = (items: any[] = []) => ({ items, offset: 0, limit: 20, hasMore: false });
    beforeEach(async () => {
        data = new BehaviorSubject({ catalogKind: 'groups' });
        await TestBed.configureTestingModule({
            imports: [NoopAnimationsModule, CatalogComponent, HttpClientTestingModule, RouterTestingModule],
            providers: [{ provide: ActivatedRoute, useValue: { data } }],
        }).compileComponents();
        http = TestBed.inject(HttpTestingController);
        fixture = TestBed.createComponent(CatalogComponent);
        fixture.detectChanges();
    });
    afterEach(() => {
        fixture.destroy();
        http.verify();
    });
    function types() {
        http.expectOne(match('groups')).flush(page());
        data.next({ catalogKind: 'types' });
        http.expectOne(match('types')).flush(page());
        http.expectOne(match('groups')).flush(page([group]));
        http.expectOne(match('debt-codes')).flush([{ ref: 'debt', code: 'D', title: 'کد بدهی' }]);
    }
    it('paginates group lookup results with the applied search term', () => {
        types();
        const c = fixture.componentInstance;
        c.groupSearch = 'نمونه';
        c.loadGroups();
        const first = http.expectOne(match('groups'));
        expect(first.request.params.get('search')).toBe('نمونه');
        first.flush({...page([group]), hasMore:true});
        c.groupSearch = 'عبارت جدید';
        c.loadGroups(true);
        const next = http.expectOne(match('groups'));
        expect(next.request.params.get('offset')).toBe('1');
        expect(next.request.params.get('search')).toBe('نمونه');
        next.flush({...page([{...group, id:'next'}]), offset:1});
        expect(c.groups.map(g => g.id)).toEqual([id, 'next']);
        expect(c.moreGroups).toBeFalse();
    });
    it('renders RTL and required field validation without synthetic fallback', async () => {
        http.expectOne(match('groups')).flush(page());
        fixture.componentInstance.newRecord();
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();
        expect(fixture.nativeElement.querySelector('button[type="submit"][disabled]')).toBeTruthy();
        fixture.componentInstance.save(false);
        http.expectNone((r) => r.method === 'POST');
    });
    it('creates with an operation key and no client actor or active override', () => {
        http.expectOne(match('groups')).flush(page());
        const c = fixture.componentInstance;
        c.newRecord();
        c.fields.code = 'G';
        c.fields.title = 'گروه';
        c.save(true);
        const r = http.expectOne(match('groups'));
        expect(r.request.method).toBe('POST');
        expect(r.request.body).toEqual({ code: 'G', title: 'گروه' });
        expect(r.request.headers.get('Idempotency-Key')).toBeTruthy();
        r.flush(group);
        http.expectOne(match('groups')).flush(page([group]));
        expect(c.message).toContain('ثبت شد');
    });
    it('searches and paginates using actual API parameters', () => {
        http.expectOne(match('groups')).flush(page([group]));
        const c = fixture.componentInstance;
        c.search = 'عنوان';
        c.activeFilter = 'false';
        c.load(20);
        const r = http.expectOne(match('groups'));
        expect(r.request.params.get('offset')).toBe('20');
        expect(r.request.params.get('search')).toBe('عنوان');
        expect(r.request.params.get('active')).toBe('false');
        r.flush(page());
    });
    it('connects the original filter submit/reset and table action to the real catalog client contract', () => {
        http.expectOne(match('groups')).flush(page([group]));
        fixture.detectChanges();
        const filter = fixture.debugElement.query(By.directive(DynamicFilterComponent))
            .componentInstance as DynamicFilterComponent;
        filter.form.patchValue({ search: 'گروه', active: 'false' });
        filter.onSubmitForm();
        const request = http.expectOne(match('groups'));
        expect(request.request.params.get('search')).toBe('گروه');
        expect(request.request.params.get('active')).toBe('false');
        expect(request.request.params.get('offset')).toBe('0');
        request.flush(page([group]));
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('aja-dynamic-table tbody').textContent).toContain('گروه');
        fixture.componentInstance.groupFilter = 'previous-group';
        filter.onClickReset();
        const reset = http.expectOne(match('groups'));
        expect(reset.request.params.has('search')).toBeFalse();
        expect(reset.request.params.has('active')).toBeFalse();
        expect(fixture.componentInstance.groupFilter).toBe('');
        reset.flush(page([group]));
        fixture.detectChanges();
        const open = [...fixture.nativeElement.querySelectorAll('aja-dynamic-table button')] as HTMLButtonElement[];
        open.find((b) => b.textContent?.includes('جزئیات / ویرایش'))!.click();
        http.expectOne((r) => r.url.endsWith('/loan-catalog/groups/' + id)).flush(group);
        expect(fixture.componentInstance.selected?.id).toBe(id);
    });
    it('preserves exact pending input/key on unknown result and prevents new writes', () => {
        http.expectOne(match('groups')).flush(page());
        const c = fixture.componentInstance;
        c.newRecord();
        c.fields.code = 'G';
        c.fields.title = 'گروه';
        c.save(true);
        const r = http.expectOne(match('groups'));
        const key = r.request.headers.get('Idempotency-Key'),
            body = r.request.body;
        r.flush({}, { status: 503, statusText: 'Unavailable' });
        c.fields.title = 'تغییر بعدی';
        c.save(true);
        http.expectNone(match('groups'));
        c.sendPending();
        const retry = http.expectOne(match('groups'));
        expect(retry.request.body).toEqual(body);
        expect(retry.request.headers.get('Idempotency-Key')).toBe(key);
        retry.flush(group);
        http.expectOne(match('groups')).flush(page([group]));
    });
    it('shows informative uniqueness conflict and requires reload instead of hiding assertions', () => {
        http.expectOne(match('groups')).flush(page());
        const c = fixture.componentInstance;
        c.newRecord();
        c.fields.code = 'G';
        c.fields.title = 'گروه';
        c.save(true);
        http.expectOne(match('groups')).flush({ code: 'CATALOG_DUPLICATE' }, { status: 409, statusText: 'Conflict' });
        expect(c.pending).toBeNull();
        expect(c.error).toContain('تکراری');
        expect(c.editing).toBeTrue();
        expect(c.fields.code).toBe('G');
        expect(c.conflict).toBeFalse();
    });
    it('confirms state transition and never issues DELETE', () => {
        http.expectOne(match('groups')).flush(page([group]));
        const confirm = spyOn(window, 'confirm').and.returnValue(false);
        const c = fixture.componentInstance;
        c.changeState(group);
        http.expectNone((r) => r.method === 'POST');
        confirm.and.returnValue(true);
        c.changeState(group);
        const r = http.expectOne((q) => q.url.endsWith('/groups/' + id + '/state'));
        expect(r.request.body).toEqual({ expectedRevision: '1', active: false });
        r.flush({ ...group, active: false, revision: '2' });
        http.expectOne(match('groups')).flush(page([{ ...group, active: false }]));
        http.expectNone((q) => q.method === 'DELETE');
    });
    it('locks referenced group metadata in the form', async () => {
        http.expectOne(match('groups')).flush(page([group]));
        fixture.componentInstance.open(group);
        http.expectOne((q) => q.url.endsWith('/groups/' + id)).flush({ ...group, hasTypes: true });
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('fieldset').disabled).toBeTrue();
        expect(fixture.nativeElement.textContent).toContain('قابل ویرایش نیست');
    });
    it('sends debt-code-only edit after a rule exists and retains document UI', () => {
        types();
        const c = fixture.componentInstance;
        c.open({ ...group, hasRule: true });
        http.expectOne((q) => q.url.endsWith('/types/' + id)).flush({
            ...group,
            groupId: id,
            debtCodeRef: 'debt',
            hasRule: true,
        });
        http.expectOne((q) => q.url.endsWith('/types/' + id + '/documents')).flush([]);
        c.fields.debtCodeRef = 'new-debt';
        c.save(true);
        const r = http.expectOne((q) => q.url.endsWith('/types/' + id));
        expect(r.request.body).toEqual({ expectedRevision: '1', debtCodeRef: 'new-debt' });
        r.flush({ ...group, groupId: id, debtCodeRef: 'new-debt', hasRule: true, revision: '2' });
        http.expectOne(match('types')).flush(page());
        http.expectOne((q) => q.url.endsWith('/types/' + id + '/documents')).flush([]);
    });
    it('renders empty and unauthorized states without mock rows', () => {
        http.expectOne(match('groups')).flush(page());
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('موردی یافت نشد');
        fixture.componentInstance.load(0);
        http.expectOne(match('groups')).flush({}, { status: 403, statusText: 'Forbidden' });
        fixture.detectChanges();
        expect(fixture.componentInstance.items).toEqual([]);
        expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
    });
    it('preserves fields on stale revision and blocks another save until explicit reload', () => {
        http.expectOne(match('groups')).flush(page([group]));
        const c = fixture.componentInstance;
        c.open(group);
        http.expectOne((q) => q.url.endsWith('/groups/' + id)).flush(group);
        c.fields.title = 'تغییر ذخیره‌نشده';
        c.save(true);
        http.expectOne((q) => q.url.endsWith('/groups/' + id)).flush(
            { code: 'REVISION_CONFLICT' },
            { status: 409, statusText: 'Conflict' },
        );
        expect(c.editing).toBeTrue();
        expect(c.conflict).toBeTrue();
        expect(c.fields.title).toBe('تغییر ذخیره‌نشده');
        expect(c.selected?.id).toBe(id);
        c.save(true);
        http.expectNone((q) => q.method === 'PATCH');
    });
    it('recovers an uncertain catalog write through GET without creating another record', () => {
        http.expectOne(match('groups')).flush(page());
        const c = fixture.componentInstance;
        c.newRecord();
        c.fields = { code: ' G ', title: 'عنوان', groupId: '', debtCodeRef: '', loanTypeRef: '' };
        c.save(true);
        const request = http.expectOne(match('groups')),
            key = request.request.headers.get('Idempotency-Key')!;
        expect(request.request.body.code).toBe(' G ');
        request.flush({}, { status: 503, statusText: 'Unknown' });
        c.recover(key);
        const recovery = http.expectOne((q) => q.url.endsWith('/groups/operations/' + key));
        expect(recovery.request.method).toBe('GET');
        recovery.flush(group);
        http.expectOne(match('groups')).flush(page([group]));
        expect(c.pending).toBeNull();
        http.expectNone((q) => q.method === 'POST');
    });
    it('protects close and record switch while keeping local input on stay', async () => {
        http.expectOne(match('groups')).flush(page([group]));
        const c = fixture.componentInstance;
        c.newRecord();
        fixture.detectChanges();
        await fixture.whenStable();
        const input = fixture.nativeElement.querySelector('#catalog-title');
        input.value = 'ورودی محلی';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        fixture.detectChanges();
        expect(c.edits?.dirty).toBeTrue();
        c.closeEditor();
        const stay = Array.from(document.querySelectorAll('dialog button')).find(
            (x) => x.textContent === 'ماندن و ادامه ویرایش',
        ) as HTMLButtonElement;
        expect(stay).toBeTruthy();
        stay.click();
        await fixture.whenStable();
        expect(c.editing).toBeTrue();
        expect(c.fields.title).toBe('ورودی محلی');
        c.open(group);
        http.expectNone((q) => q.url.endsWith('/groups/' + id));
        const leave = Array.from(document.querySelectorAll('dialog button')).find(
            (x) => x.textContent === 'خروج بدون ذخیره',
        ) as HTMLButtonElement;
        leave.click();
        await fixture.whenStable();
        http.expectOne((q) => q.url.endsWith('/groups/' + id)).flush(group);
        expect(c.fields.title).toBe('گروه');
    });
    it('shows scope and restrictions while keeping technical identifiers in disclosure', async () => {
        http.expectOne(match('groups')).flush(page([group]));
        const c = fixture.componentInstance;
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('table').textContent).not.toContain(id);
        c.open(group);
        http.expectOne((q) => q.url.endsWith('/groups/' + id)).flush({ ...group, hasTypes: true });
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('رکوردهای غیرفعال');
        expect(fixture.nativeElement.textContent).toContain('تغییر وضعیت آن نیز مجاز نیست');
        expect(fixture.nativeElement.querySelector('.admin-table-wrap')).toBeNull();
        expect(fixture.nativeElement.querySelector('.admin-editor details')).toBeTruthy();
        c.changeState({ ...group, hasTypes: true });
        http.expectNone((q) => q.method === 'POST');
    });
    it('does not invent a prior inactive state or missing reference on a creation event', () => {
        http.expectOne(match('groups')).flush(page([group]));
        const c = fixture.componentInstance;
        const changes = c.eventChanges({ before: {}, after: { ...group, active: true } });
        expect(changes.find((x) => x.label === 'وضعیت')?.before).toBe('ثبت نشده');
        expect(c.displayValue('groupId', '')).toBe('ثبت نشده');
        expect(
            c.eventChanges({ before: { active: false }, after: { active: true } }).find((x) => x.label === 'وضعیت')
                ?.before,
        ).toBe('غیرفعال');
    });
    it('loads only versions of the selected loan type without treating drafts as active', () => {
        types();
        const c = fixture.componentInstance;
        c.open(group);
        http.expectOne((q) => q.url.endsWith('/types/' + id)).flush({ ...group, groupId: id, debtCodeRef: 'debt' });
        http.expectOne((q) => q.url.endsWith('/types/' + id + '/documents')).flush([]);
        c.loadPolicies();
        const request = http.expectOne((q) => q.url.endsWith('/loan-policies'));
        expect(request.request.params.get('loanTypeId')).toBe(id);
        request.flush({
            items: [
                {
                    id: 'version',
                    version: 1,
                    lifecycle: 'draft',
                    effectiveFrom: '2026-01-01',
                    effectiveTo: '2026-12-31',
                },
            ],
            hasMore: false,
        });
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('پیش‌نویس؛ مصوب نیست');
        http.expectNone((q) => q.method === 'POST');
    });
});

import { TestBed, ComponentFixture } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { ApplicationDraftComponent } from './application-draft.component';
import { developmentRoutes } from '../../foundation/navigation/development-routes';

describe('Application draft UI and typed HTTP client (synthetic responses only)', () => {
    let fixture: ComponentFixture<ApplicationDraftComponent>;
    let http: HttpTestingController;
    const id = '11111111-1111-4111-8111-111111111111';
    const original = { id, notes: 'synthetic old', revision: '1', archivedAt: null };
    const match = (r: { url: string }) => r.url.endsWith(`/application-drafts/${id}`);
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ApplicationDraftComponent, HttpClientTestingModule],
            providers: [{ provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ id })) } }],
        }).compileComponents();
        http = TestBed.inject(HttpTestingController);
        fixture = TestBed.createComponent(ApplicationDraftComponent);
        fixture.detectChanges();
    });
    afterEach(() => {
        fixture.destroy();
        http.verify();
    });
    it('loads an existing record and renders Persian RTL form and revision', async () => {
        expect(fixture.componentInstance.loading).toBeTrue();
        http.expectOne(match).flush(original);
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();
        expect(fixture.nativeElement.querySelector('textarea').value).toBe(original.notes);
        expect(fixture.nativeElement.textContent).toContain('نسخه: 1');
    });
    it('sends explicit revision and one operation key, then updates the displayed record', () => {
        http.expectOne(match).flush(original);
        const c = fixture.componentInstance;
        c.notes = 'synthetic new';
        c.submit('edit');
        const r = http.expectOne(match);
        expect(r.request.method).toBe('PATCH');
        expect(r.request.body).toEqual({ expectedRevision: '1', notes: c.notes });
        expect(r.request.headers.get('Idempotency-Key')).toBeTruthy();
        r.flush({ ...original, notes: c.notes, revision: '2' });
        expect(c.pending).toBeNull();
        expect(c.draft?.revision).toBe('2');
    });
    it('preserves the exact command and operation key after uncertain response; prevents a second mutation', () => {
        http.expectOne(match).flush(original);
        const c = fixture.componentInstance;
        c.notes = 'synthetic new';
        c.submit('edit');
        const first = http.expectOne(match);
        const key = first.request.headers.get('Idempotency-Key');
        const body = first.request.body;
        first.flush({}, { status: 503, statusText: 'Unavailable' });
        c.notes = 'changed afterward';
        c.submit('archive');
        http.expectNone(match);
        c.load();
        http.expectNone(match);
        c.sendPending();
        const retry = http.expectOne(match);
        expect(retry.request.headers.get('Idempotency-Key')).toBe(key);
        expect(retry.request.body).toEqual(body);
        retry.flush({ ...original, notes: body.notes, revision: '2' });
        expect(c.notes).toBe(body.notes);
    });
    it('conflict does not overwrite; requires fresh loading', () => {
        http.expectOne(match).flush(original);
        const c = fixture.componentInstance;
        c.notes = 'changed';
        c.submit('edit');
        http.expectOne(match).flush({}, { status: 409, statusText: 'Conflict' });
        expect(c.draft?.revision).toBe('1');
        expect(c.notes).toBe('changed');
        expect(c.conflict).toBeTrue();
        expect(c.pending).toBeNull();
        c.submit('edit');
        http.expectNone(match);
        expect(c.error).toContain('بازیابی');
    });
    it('archives through POST without DELETE and disables edits after success', async () => {
        http.expectOne(match).flush(original);
        const c = fixture.componentInstance;
        c.submit('archive');
        const r = http.expectOne((q) => q.url.endsWith(`/application-drafts/${id}/archive`));
        expect(r.request.method).toBe('POST');
        expect(r.request.body).toEqual({ expectedRevision: '1' });
        r.flush({ ...original, revision: '2', archivedAt: '2026-10-16T00:00:00Z' });
        c.submit('edit');
        http.expectNone(match);
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('textarea').disabled).toBeTrue();
    });
    it('unavailable read shows no synthetic or previous-data fallback', () => {
        http.expectOne(match).flush({}, { status: 503, statusText: 'Unavailable' });
        fixture.detectChanges();
        expect(fixture.componentInstance.draft).toBeNull();
        expect(fixture.nativeElement.querySelector('textarea')).toBeNull();
        expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
        expect(developmentRoutes(true)).toEqual([]);
        expect(
            developmentRoutes(false).some((route) => route.path === 'development/application-drafts/:id'),
        ).toBeTrue();
    });
});

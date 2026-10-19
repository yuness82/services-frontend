import { TestBed } from '@angular/core/testing';
import { HttpClient, HTTP_INTERCEPTORS } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DemoIdentityChange, DemoIdentityChangeInterceptor } from './demo-identity-change';
import { DemoSession } from './demo-session';
import { UnsavedChanges } from '../app/foundation/ui/unsaved-changes';
describe('Cross-tab demo identity edit isolation', () => {
    let http: HttpClient, backend: HttpTestingController, boundary: DemoIdentityChange;
    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [{ provide: HTTP_INTERCEPTORS, useClass: DemoIdentityChangeInterceptor, multi: true }],
        });
        http = TestBed.inject(HttpClient);
        backend = TestBed.inject(HttpTestingController);
        boundary = TestBed.inject(DemoIdentityChange);
    });
    afterEach(() => {
        backend.verify();
        TestBed.inject(DemoSession).ngOnDestroy();
    });
    it('does not send an old form command after another tab changes identity', () => {
        boundary.blocked = true;
        let status = 0;
        http.post('/api/application-journeys/old/save-terms', {}).subscribe({ error: (e) => (status = e.status) });
        backend.expectNone(() => true);
        expect(status).toBe(409);
    });
    it('allows only the explicit session recovery transport while frozen', () => {
        boundary.blocked = true;
        http.post('/api/local-demo/session', { persona: 'synthetic-previous' }).subscribe();
        backend.expectOne('/api/local-demo/session').flush({});
    });
    it('keeps dirty local input in memory and blocks instead of reloading silently', () => {
        const session = TestBed.inject(DemoSession);
        TestBed.inject(UnsavedChanges).active = { dirty: true, pending: null } as any;
        window.dispatchEvent(
            new StorageEvent('storage', { key: 'loan-local-demo-persona-change', newValue: 'synthetic-switch' }),
        );
        expect(session.identityChange.blocked).toBeTrue();
    });
});

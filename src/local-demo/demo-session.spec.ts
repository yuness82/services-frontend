import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DemoSession } from './demo-session';
describe('isolated local demo navigation boundary', () => {
    let service: DemoSession, http: HttpTestingController;
    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
        service = TestBed.inject(DemoSession);
        http = TestBed.inject(HttpTestingController);
    });
    afterEach(() => {
        service.ngOnDestroy();
        http.verify();
    });
    it('does not expose routes with an unavailable session', () => {
        expect(service.allowed('/dashboard')).toBeFalse();
        expect(service.allowed('/loan/configuration/loan-groups')).toBeFalse();
    });
    it('only allows server-listed areas and their specific detail routes', () => {
        service.current.next({
            allowedPaths: ['/loan/applications/drafts', '/loan/configuration/loan-policies'],
        } as any);
        expect(service.allowed('/loan/applications/drafts/11111111-1111-4111-8111-111111111111')).toBeTrue();
        expect(
            service.allowed('/loan/configuration/loan-policies/11111111-1111-4111-8111-111111111111/review'),
        ).toBeTrue();
        expect(service.allowed('/loan/configuration/formula-definitions')).toBeFalse();
        expect(service.allowed('/loan/applications/drafts/../../admin')).toBeFalse();
    });
    it('cannot start demo requests from the normal Angular environment', async () => {
        await expectAsync(service.refresh()).toBeRejectedWithError('LOCAL_DEMO_FRONTEND_REFUSED');
        http.expectNone(() => true);
        expect(service.current.value).toBeNull();
    });
});

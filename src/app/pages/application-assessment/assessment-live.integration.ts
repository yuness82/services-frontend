// Test-only browser identity transport; never registered in application providers.
import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { AssessmentComponent } from './assessment.component';
class FixtureTransport implements HttpInterceptor {
    intercept(r: HttpRequest<unknown>, next: HttpHandler) {
        const path = r.url.match(/\/(application-journeys|application-assessments)(?:\/.*)?$/)?.[0];
        if (!path) throw new Error('Unexpected fixture endpoint');
        return next.handle(
            r.clone({ url: 'http://127.0.0.1:63842' + path, setHeaders: { 'x-fixture-role': 'applicant' } }),
        );
    }
}
describe('Readiness real RTL browser/API/isolated PostgreSQL', () => {
    it('persists same/cross-region conflict, unavailable evidence and technically complete but officially blocked assessments', async () => {
        await TestBed.configureTestingModule({
            imports: [AssessmentComponent, RouterTestingModule],
            providers: [{ provide: HTTP_INTERCEPTORS, useClass: FixtureTransport, multi: true }],
        }).compileComponents();
        const fixture = TestBed.createComponent(AssessmentComponent),
            c = fixture.componentInstance;
        fixture.detectChanges();
        const wait = async (p: () => boolean) => {
            const end = Date.now() + 10000;
            while (!p()) {
                if (Date.now() > end) throw new Error('Assessment timeout ' + c.error);
                await new Promise((r) => setTimeout(r, 25));
                fixture.detectChanges();
            }
        };
        try {
            await wait(() => !c.loading && c.items.length === 4);
            expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();
            const seen = new Set<string>();
            for (const item of c.items) {
                c.open(item);
                await wait(() => c.history.length > 0);
                const oldId = c.history[0].id;
                c.assess();
                await wait(() => !c.busy && !!c.result);
                const r = c.result!;
                expect(r.id).not.toBe(oldId);
                expect(r.readiness.officialSubmission).toBe('NOT_PERMITTED');
                expect(r.readiness.officialApplicationNumber).toBeNull();
                expect(r.readiness.financialObligation).toBeFalse();
                if (r.checks.some((x) => x.id === 'same-region-applications' && x.result === 'FAIL')) seen.add('same');
                if (r.checks.some((x) => x.id === 'cross-region-applications' && x.result === 'FAIL'))
                    seen.add('cross');
                if (
                    r.checks.some((x) => x.id === 'identity' && x.result === 'EVIDENCE_UNAVAILABLE') &&
                    r.checks.some((x) => x.id === 'repayment-history' && x.result === 'EVIDENCE_UNAVAILABLE')
                )
                    seen.add('missing');
                if (r.readiness.technicalWorkflow === 'COMPLETE' && r.readiness.businessChecks === 'PASSED')
                    seen.add('complete');
                c.read(r.id);
                await wait(() => !c.loading && !!c.result?.freshness);
                expect(c.result!.freshness!.state).toBe('MATCHES_CURRENT_EVIDENCE');
                expect(fixture.nativeElement.textContent).toContain('ارسال رسمی: غیرمجاز');
            }
            expect([...seen].sort()).toEqual(['complete', 'cross', 'missing', 'same']);
            expect(c.error).toBe('');
        } finally {
            fixture.destroy();
        }
    }, 45000);
});

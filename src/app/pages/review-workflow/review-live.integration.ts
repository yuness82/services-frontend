// Deterministic fake identity transport ONLY in the dedicated isolated browser test.
import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, HttpClient, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { firstValueFrom } from 'rxjs';
import { ReviewComponent } from './review.component';
class ReviewWorkflowFixtureTransport implements HttpInterceptor {
    static actor = 'review-author';
    intercept(request: HttpRequest<unknown>, next: HttpHandler) {
        const path = request.url.match(/\/(review-cases|formula-definitions)(?:\/.*)?$/)?.[0];
        if (!path) throw new Error('Unexpected fixture endpoint');
        return next.handle(
            request.clone({
                url: 'http://127.0.0.1:63842' + path,
                setHeaders: { 'x-fixture-actor': ReviewWorkflowFixtureTransport.actor },
            }),
        );
    }
}
describe('Review workflow real RTL/API/PostgreSQL', () => {
    it('submits, assigns, comments and compares a nonauthoritative golden example', async () => {
        await TestBed.configureTestingModule({
            imports: [ReviewComponent, RouterTestingModule],
            providers: [{ provide: HTTP_INTERCEPTORS, useClass: ReviewWorkflowFixtureTransport, multi: true }],
        }).compileComponents();
        const literal = (value: string) => ({ kind: 'literal', type: 'decimal', unit: 'scalar', value });
        const formula = await firstValueFrom(
            TestBed.inject(HttpClient).post<any>(
                '/formula-definitions',
                {
                    definition: {
                        language: 'loan-ast-v1',
                        purpose: 'total-loan',
                        result: { type: 'decimal', unit: 'scalar' },
                        expression: { kind: 'binary', op: '+', left: literal('0.1'), right: literal('0.2') },
                    },
                },
                { headers: { 'Idempotency-Key': crypto.randomUUID() } },
            ),
        );
        const fixture = TestBed.createComponent(ReviewComponent),
            c = fixture.componentInstance;
        fixture.detectChanges();
        const ready = async (p: () => boolean) => {
            const end = Date.now() + 10000;
            while (!p()) {
                if (Date.now() > end) throw new Error('Review fixture timeout: ' + c.error);
                await new Promise((r) => setTimeout(r, 25));
                fixture.detectChanges();
            }
        };
        const click = (label: string) => {
            const button = [...fixture.nativeElement.querySelectorAll('button')].find(
                (b: any) => b.textContent.trim() === label,
            ) as HTMLButtonElement;
            expect(button).toBeTruthy();
            button.click();
            fixture.detectChanges();
        };
        try {
            await ready(() => !c.loading);
            expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();
            click('دریافت نسخه‌ها');
            await ready(() => c.versions.some((v) => v.id === formula.id));
            c.versionId = formula.id;
            fixture.detectChanges();
            click('ایجاد پرونده بازبینی');
            await ready(() => !!c.selected && !c.busy);
            c.evaluationDate = '2026-01-01';
            fixture.detectChanges();
            click('ارسال برای بازبینی فنی');
            click('تأیید ثبت این عملیات فنی');
            await ready(() => c.selected?.state === 'SUBMITTED_FOR_REVIEW' && !c.busy);
            ReviewWorkflowFixtureTransport.actor = 'assigner';
            c.assignmentReference = 'synthetic-browser-assignment';
            fixture.detectChanges();
            click('تخصیص با قرارداد مجوز');
            await ready(() => c.selected?.state === 'UNDER_REVIEW' && !c.busy);
            expect(c.selected!.reviewerRef).toBe('reviewer');
            ReviewWorkflowFixtureTransport.actor = 'reviewer';
            click('نسخه ارسالی');
            expect(fixture.nativeElement.textContent).toContain('0.1');
            click('نظر و یافته بازبین');
            c.comment = 'Synthetic browser finding';
            fixture.detectChanges();
            click('ثبت نظر');
            await ready(() => !c.busy && c.events.some((e) => e.action === 'comment'));
            click('شواهد و آزمایش‌ها');
            c.evidenceId = 'synthetic-browser';
            c.evidenceVersion = '1';
            c.evidenceFingerprint = 'a'.repeat(64);
            c.evidenceProvenance = 'Synthetic, never approved';
            c.goldenDate = '2026-01-01';
            c.expectedValue = '0.3';
            c.expectedUnit = 'scalar';
            click('ثبت نمونه غیرمصوب');
            await ready(() => !c.busy && c.goldenEvents.length === 1);
            c.exampleEventId = c.goldenEvents[0].id;
            fixture.detectChanges();
            click('مقایسه دقیق آزمایشی');
            await ready(() => !c.busy && !!c.selected?.lastComparison);
            expect(c.selected!.lastComparison.status).toBe('EXACT_MATCH');
            expect(c.selected!.formallyApproved).toBeFalse();
            expect(c.selected!.financiallyActive).toBeFalse();
            expect(c.error).toBe('');
        } finally {
            fixture.destroy();
            ReviewWorkflowFixtureTransport.actor = 'review-author';
        }
    }, 20000);
});

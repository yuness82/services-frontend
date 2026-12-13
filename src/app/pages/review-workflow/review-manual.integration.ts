/** Isolated manual Chromium -> MAIN ReviewComponent -> real module API/PostgreSQL. Never a production route. */
import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, HttpClient, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { firstValueFrom } from 'rxjs';
import { ReviewComponent } from './review.component';
class ReviewManualTransport implements HttpInterceptor {
    static actor = 'review-author';
    intercept(r: HttpRequest<unknown>, next: HttpHandler) {
        const p = r.url.match(/\/(review-cases|formula-definitions|loan-policies)(?:\/.*)?$/)?.[0];
        if (!p) throw Error('Unexpected fixture endpoint');
        return next.handle(
            r.clone({
                url: 'http://127.0.0.1:63842' + p,
                setHeaders: { 'x-fixture-actor': ReviewManualTransport.actor },
            }),
        );
    }
}
describe('C3 manual persistent review workspace', () => {
    it('keeps exact policy evidence, records corrections, rejects stale decisions and denies unknown actors', async () => {
        await TestBed.configureTestingModule({
            imports: [ReviewComponent, RouterTestingModule],
            providers: [{ provide: HTTP_INTERCEPTORS, useClass: ReviewManualTransport, multi: true }],
        }).compileComponents();
        const f = TestBed.createComponent(ReviewComponent),
            c = f.componentInstance,
            http = TestBed.inject(HttpClient);
        f.detectChanges();
        const get = (url: string) => firstValueFrom(http.get<any>(url));
        const post = (url: string, body: any, key = crypto.randomUUID()) =>
            firstValueFrom(http.post<any>(url, body, { headers: { 'Idempotency-Key': key } }));
        const command = async (s: any, action: string, payload: any = {}) =>
            post('/review-cases/' + s.id + '/' + action, { expectedRevision: s.revision, ...payload });
        let policy: any, review: any, first: any, formula: any, failure: unknown, finish!: () => void;
        const panel = document.createElement('aside');
        panel.dir = 'rtl';
        panel.style.cssText = 'padding:1rem;background:#fff2c6;color:#26364d';
        panel.textContent = 'TEST ONLY — رابط اصلی، هویت مصنوعی و PostgreSQL مستقل؛ فاقد اختیار بانکی';
        const message = document.createElement('p');
        panel.append(message);
        const button = (label: string, action: () => Promise<void>) => {
            const b = document.createElement('button');
            b.textContent = label;
            b.onclick = () =>
                void action().catch((e) => {
                    failure = e;
                    message.textContent = e.message;
                });
            panel.append(b);
        };
        button('آماده‌سازی پرونده قانون و دو ثبت نسخه', async () => {
            ReviewManualTransport.actor = 'review-author';
            const literal = (value: string) => ({ kind: 'literal', type: 'decimal', unit: 'scalar', value });
            const definition = (purpose: string) => ({
                language: 'loan-ast-v1',
                purpose,
                result: { type: 'decimal', unit: 'scalar' },
                expression: literal('100'),
            });
            const refs: Record<string, any> = {};
            for (const purpose of [
                'repayment-capacity',
                'installment',
                'first-installment',
                'principal-installment',
                'first-principal',
            ]) {
                const v = await post('/formula-definitions', { definition: definition(purpose) });
                refs[purpose] = { id: v.id, revision: v.revision };
                formula = v;
            }
            const existing = await get('/loan-policies');
            if (!existing.items.length) throw Error('Identified fixture needs existing synthetic loan type');
            const configuration = {
                disbursementMode: 'single',
                reviewMode: 'central',
                supervisorApproval: false,
                deductOtherOverdue: false,
                amountMode: 'fixed',
                fixedAmount: { value: '100.00', unit: 'scalar' },
                durationMode: 'fixed',
                fixedMonths: 12,
                minimumMonths: 1,
                maximumMonths: 24,
                installmentMode: 'single-period',
                periods: [
                    {
                        months: 12,
                        growthRate: { value: '0', unit: 'scalar' },
                        formulas: ['installment', 'first-installment', 'principal-installment', 'first-principal'].map(
                            (purpose) => ({ purpose, reference: refs[purpose] }),
                        ),
                    },
                ],
                partialPayment: false,
                insuranceRequired: false,
                capacityFormula: refs['repayment-capacity'],
            };
            policy = await post('/loan-policies', {
                loanTypeId: existing.items[0].loanTypeId,
                effectiveFrom: '2026-01-01',
                effectiveTo: '2026-12-31',
                configuration,
            });
            review = await post('/review-cases', {
                target: { type: 'policy', versionId: policy.id, revision: policy.revision },
            });
            first = review;
            review = await command(review, 'submit', { evaluationDate: '2026-01-01' });
            ReviewManualTransport.actor = 'assigner';
            review = await command(review, 'assign', { assignmentReference: 'C3_SYNTHETIC_ASSIGNMENT' });
            ReviewManualTransport.actor = 'reviewer';
            review = await command(review, 'request-changes', {
                comment: 'مقدار آزمایشی و توضیح نسخه را دوباره بررسی کنید.',
            });
            review = await command(review, 'return');
            ReviewManualTransport.actor = 'review-author';
            policy = await firstValueFrom(
                http.patch<any>(
                    '/loan-policies/' + policy.id,
                    {
                        expectedRevision: policy.revision,
                        configuration: {
                            ...configuration,
                            fixedAmount: { value: '101.00000000000000000001', unit: 'scalar' },
                        },
                        effectiveFrom: policy.effectiveFrom,
                        effectiveTo: policy.effectiveTo,
                    },
                    { headers: { 'Idempotency-Key': crypto.randomUUID() } },
                ),
            );
            review = await command(review, 'resubmit', {
                target: { type: 'policy', versionId: policy.id, revision: policy.revision },
                evaluationDate: '2026-01-01',
            });
            ReviewManualTransport.actor = 'assigner';
            review = await command(review, 'assign', { assignmentReference: 'C3_SECOND_ASSIGNMENT' });
            ReviewManualTransport.actor = 'reviewer';
            const source = {
                kind: 'golden-source',
                id: 'C3_SYNTHETIC_ONLY',
                version: '1',
                fingerprint: 'a'.repeat(64),
                provenance: 'نمونه مصنوعی فنی؛ هیچ نتیجه مالی مصوبی ندارد',
                verification: 'UNVERIFIED_REFERENCE',
            };
            review = await command(review, 'evidence', { reference: source });
            review = await command(review, 'golden', {
                example: {
                    classification: 'SYNTHETIC_TECHNICAL',
                    source,
                    effectiveDate: '2026-01-01',
                    precisionPolicy: null,
                    roundingPolicy: null,
                    inputs: {},
                    expected: { type: 'decimal', unit: 'scalar', value: '101.00000000000000000001' },
                },
            });
            c.edits?.saved();
            c.open(review.id);
            message.textContent = 'پرونده آماده است؛ بازبین مصنوعی. دو ثبت ثابت قانون و نمونه غیرمصوب موجود است.';
        });
        button('شخصیت آزمون: بازبین', async () => {
            ReviewManualTransport.actor = 'reviewer';
            message.textContent = 'بازبین مصنوعی؛ اختیار به همان قرارداد آزمون محدود است.';
        });
        button('شخصیت آزمون: نویسنده', async () => {
            ReviewManualTransport.actor = 'review-author';
            message.textContent = 'نویسنده مصنوعی؛ حق پاسخ به جای بازبین ندارد.';
        });
        button('تغییر پرونده از نشست مستقل', async () => {
            ReviewManualTransport.actor = 'reviewer';
            const head = await get('/review-cases/' + review.id);
            await command(head, 'comment', { comment: 'نظر ثبت‌شده از نشست مستقل آزمون' });
            message.textContent = 'نسخه سرور تغییر کرد؛ متن محلی را ثبت کنید تا تعارض آزموده شود.';
        });
        button('پایان سناریوی بازبینی', async () => finish());
        document.body.prepend(panel);
        const tick = setInterval(() => f.detectChanges(), 150);
        try {
            await new Promise<void>((r) => (finish = r));
            if (failure) throw failure;
            expect(first).toBeTruthy();
            expect(c.comment).toBe('');
            expect(c.conflict).toBeFalse();
            ReviewManualTransport.actor = 'review-author';
            const saved = await get('/review-cases/' + review.id),
                events = await get('/review-cases/' + review.id + '/history');
            expect(saved.state).toBe('CHANGES_REQUESTED');
            expect(events.filter((e: any) => e.action === 'request-changes').length).toBe(2);
            expect(events.some((e: any) => e.payload.comment === 'نظر پس از تعارض')).toBeTrue();
            expect(events.some((e: any) => e.action === 'golden')).toBeTrue();
            expect(events[0].result.contentFingerprint).toBe(first.contentFingerprint);
            expect(saved.sourceSnapshot.configuration.fixedAmount.value).toBe('101.00000000000000000001');
            expect(saved.formallyApproved).toBeFalse();
            expect(saved.financiallyActive).toBeFalse();
            const key = crypto.randomUUID(),
                body = { expectedRevision: saved.revision, comment: 'تکرار امن آزمون' };
            const a = await post('/review-cases/' + review.id + '/comment', body, key),
                b = await post('/review-cases/' + review.id + '/comment', body, key);
            expect(a).toEqual(b);
            expect(await get('/review-cases/operations/' + key)).toEqual(a);
            let conflict = false;
            try {
                await post('/review-cases/' + review.id + '/comment', { ...body, comment: 'ورودی متفاوت' }, key);
            } catch (e: any) {
                conflict = e.status === 409;
            }
            expect(conflict).toBeTrue();
            ReviewManualTransport.actor = 'intruder';
            for (const url of ['/review-cases/' + review.id, '/review-cases/operations/' + key]) {
                let denied = false;
                try {
                    await get(url);
                } catch (e: any) {
                    denied = e.status === 403;
                }
                expect(denied).toBeTrue();
            }
            ReviewManualTransport.actor = 'reviewer';
            let denied = false;
            try {
                await post('/review-cases/' + review.id + '/assign', {
                    expectedRevision: a.revision,
                    assignmentReference: 'forged',
                });
            } catch (e: any) {
                denied = e.status === 403;
            }
            expect(denied).toBeTrue();
        } finally {
            clearInterval(tick);
            f.destroy();
            panel.remove();
            ReviewManualTransport.actor = 'review-author';
        }
    }, 1200000);
});

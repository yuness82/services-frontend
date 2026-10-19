/** Explicit manual Chromium rehearsal only. Real PolicyComponent/HTTP/PostgreSQL, synthetic isolated identity.
 * Not imported by application routes or production builds. Never use the shared interactive demo database.
 */
import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { firstValueFrom } from 'rxjs';
import { PolicyComponent } from './policy.component';
import { PolicyClient, PolicyVersion } from './policy.client';
class ManualPolicyTransport implements HttpInterceptor {
    intercept(r: HttpRequest<any>, next: HttpHandler) {
        const path = r.url.match(
            /\/(loan-policies|loan-catalog|loan-policy-reviews|formula-definitions)(?:\/.*)?$/,
        )?.[0];
        if (!path) throw Error('Unexpected test destination');
        return next.handle(
            r.clone({
                url: 'http://127.0.0.1:63842' + path,
                setHeaders: { 'x-fixture-actor': 'fixture-policy-admin' },
            }),
        );
    }
}
let finish: () => void;
class ManualPolicyPanel {
    working = false;
    message = '';
    base: PolicyVersion | null = null;
    previous: PolicyVersion | null = null;
    editor!: PolicyComponent;
    constructor(private client: PolicyClient) {}
    async prepare() {
        this.working = true;
        try {
            const c = this.editor;
            if (!c.types.length || !c.fields.length) throw Error('Wait for authorized catalog');
            c.loanTypeId = c.types[0].id;
            const configuration = {
                fixedAmount: { value: '9007199254740993.00000001', unit: 'واحد مصنوعی؛ فاقد تصویب' },
                minimumMonths: 6,
                maximumMonths: 24,
                supervisorApproval: false,
                documents: [{ documentTypeRef: 'SYNTHETIC_DOCUMENT', required: true }],
                guarantorBands: [{ ageFrom: '20', ageTo: '60', serviceFrom: '0', serviceTo: '30', count: 1 }],
            };
            this.base = await firstValueFrom(
                this.client.write({
                    action: 'create',
                    id: null,
                    key: crypto.randomUUID(),
                    body: {
                        loanTypeId: c.loanTypeId,
                        effectiveFrom: '2040-01-01',
                        effectiveTo: '2040-12-31',
                        configuration,
                    },
                }),
            );
            this.previous = await firstValueFrom(
                this.client.write({
                    action: 'copy',
                    id: this.base.id,
                    key: crypto.randomUUID(),
                    body: {
                        loanTypeId: c.loanTypeId,
                        effectiveFrom: '2039-01-01',
                        effectiveTo: '2039-12-31',
                        configuration,
                    },
                }),
            );
            c.edits?.saved();
            c.items = [this.base, this.previous];
            c.open(this.base);
            this.message = 'پرونده مصنوعی در PostgreSQL مستقل ثبت شد.';
        } catch (e) {
            this.message = 'آماده‌سازی ناموفق: ' + (e as Error).message;
        } finally {
            this.working = false;
        }
    }
    async conflict() {
        this.working = true;
        try {
            const c = this.editor,
                base = c.selected!;
            await firstValueFrom(
                this.client.write({
                    action: 'edit',
                    id: base.id,
                    key: crypto.randomUUID(),
                    body: {
                        expectedRevision: base.revision,
                        effectiveFrom: base.effectiveFrom,
                        effectiveTo: base.effectiveTo,
                        configuration: { ...base.configuration, maximumMonths: 30 },
                    },
                }),
            );
            c.update(c.editor('minimumMonths')!, 7);
            c.save(true);
            this.message = 'یک جلسه مستقل نسخه سرور را تغییر داد؛ ذخیره فرم قدیمی باید با تعارض رد شود.';
        } catch (e) {
            this.message = (e as Error).message;
        } finally {
            this.working = false;
        }
    }
    comparison() {
        this.editor.comparisonId = this.previous!.id;
        this.editor.changeSection('comparison');
        this.editor.compare();
    }
    end() {
        finish();
    }
}
// The test controls only its own mounted instance. No fake HTTP responses or global production identity.
describe('Manual isolated policy visual walkthrough', () => {
    it('keeps actual editor available for explicitly operated Chromium verification', async () => {
        await TestBed.configureTestingModule({
            imports: [PolicyComponent, RouterTestingModule],
            providers: [{ provide: HTTP_INTERCEPTORS, useClass: ManualPolicyTransport, multi: true }],
        }).compileComponents();
        const f = TestBed.createComponent(PolicyComponent);
        f.detectChanges();
        // DOM controls dispatch to this test's real component, not application globals.
        const panel = document.createElement('section');
        panel.dir = 'rtl';
        panel.style.cssText = 'background:#fff2c6;color:#26364d;padding:1rem;position:relative;z-index:10';
        panel.innerHTML =
            '<strong>TEST ONLY — ویرایشگر واقعی Angular / API / PostgreSQL مستقل؛ داده و اختیار مصنوعی</strong><p id="manual-message" role="status"></p>';
        const state = new ManualPolicyPanel(TestBed.inject(PolicyClient));
        state.editor = f.componentInstance;
        const buttons: [string, () => any][] = [
            ['آماده‌سازی پرونده آزمون', () => state.prepare()],
            ['ایجاد تعارض واقعی دو جلسه', () => state.conflict()],
            ['انتخاب نسخه برای مقایسه', () => state.comparison()],
        ];
        for (const [label, action] of buttons) {
            const b = document.createElement('button');
            b.textContent = label;
            b.onclick = () => {
                void Promise.resolve(action()).finally(() => {
                    panel.querySelector('#manual-message')!.textContent = state.message;
                    f.detectChanges();
                });
            };
            panel.append(b);
        }
        document.body.prepend(panel);
        const done = document.createElement('button');
        done.textContent = 'پایان بازبینی';
        panel.append(done);
        const tick = setInterval(() => f.detectChanges(), 200);
        try {
            await new Promise<void>((resolve) => {
                finish = resolve;
                done.onclick = resolve as any;
            });
            expect(state.base).toBeTruthy();
            expect(f.componentInstance.selected?.lifecycle).toBe('draft');
            expect(f.componentInstance.review).toBeTruthy();
            expect(f.componentInstance.findings.some((x) => x.severity === 'APPROVAL_REQUIRED')).toBeTrue();
            expect(f.componentInstance.review!.financialActivation).toBe('BLOCKED');
            expect(f.componentInstance.comparisonChanges.some((x) => x.key === 'maximumMonths')).toBeTrue();
        } finally {
            clearInterval(tick);
            panel.remove();
            f.destroy();
            TestBed.resetTestingModule();
        }
    }, 1200000);
});

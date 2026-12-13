/** Manual Chromium rehearsal of the MAIN component; isolated real PostgreSQL/API only. Never in app routes. */
import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { firstValueFrom } from 'rxjs';
import { FormulaComponent } from './formula.component';
import { FormulaClient, FormulaVersion } from './formula.client';
class VersionTransport implements HttpInterceptor {
    static actor = 'formula-C2-test';
    intercept(r: HttpRequest<unknown>, next: HttpHandler) {
        const p = r.url.match(/\/formula-definitions(?:\/.*)?$/)?.[0];
        if (!p) throw Error('Unexpected fixture destination');
        return next.handle(
            r.clone({ url: 'http://127.0.0.1:63842' + p, setHeaders: { 'x-fixture-actor': VersionTransport.actor } }),
        );
    }
}
describe('C2 real formula version browser/API/PostgreSQL', () => {
    it('preserves snapshots, references and local edits through version comparison, conflicts, refresh and denied access', async () => {
        const providers = [{ provide: HTTP_INTERCEPTORS, useClass: VersionTransport, multi: true }];
        await TestBed.configureTestingModule({
            imports: [FormulaComponent, RouterTestingModule],
            providers,
        }).compileComponents();
        let f = TestBed.createComponent(FormulaComponent);
        f.detectChanges();
        const c = f.componentInstance,
            client = TestBed.inject(FormulaClient);
        let base: FormulaVersion | null = null,
            copy: FormulaVersion | null = null,
            remote: FormulaVersion | null = null;
        const literal = (value: string) => ({
            language: 'loan-ast-v1',
            purpose: 'total-loan',
            result: { type: 'decimal', unit: 'scalar' },
            expression: { kind: 'literal', type: 'decimal', unit: 'scalar', value },
        });
        const write = (action: string, id: string | null, body: any) =>
            firstValueFrom(client.execute({ action, id, key: crypto.randomUUID(), body }));
        const panel = document.createElement('aside');
        panel.dir = 'rtl';
        panel.style.cssText = 'padding:1rem;background:#fff2c6;color:#26364d';
        panel.textContent = 'TEST ONLY — فرانت‌اند اصلی، API و PostgreSQL مستقل؛ بدون اختیار یا فرمول بانکی';
        const message = document.createElement('p');
        message.id = 'c2-fixture-message';
        panel.append(message);
        let failure: unknown;
        const button = (label: string, action: () => Promise<void>) => {
            const b = document.createElement('button');
            b.textContent = label;
            b.onclick = () =>
                void action().catch((e) => {
                    failure = e;
                    message.textContent = String(e.message);
                });
            panel.append(b);
        };
        button('آماده‌سازی دو نسخه مستقل آزمون', async () => {
            base = await write('create', null, { definition: literal('0.125') });
            copy = await write('copy', base!.id, { expectedRevision: base!.revision });
            copy = await write('edit', copy!.id, { expectedRevision: copy!.revision, definition: literal('0.25') });
            c.edits?.saved();
            c.items = [base!, copy!];
            c.open(copy!);
            message.textContent = 'دو نسخه ذخیره شدند؛ نسخه مبنا 0.125 و نسخه کپی 0.25، صرفاً داده مصنوعی.';
        });
        button('ایجاد تغییر از جلسه مستقل آزمون', async () => {
            const selected = c.selected!;
            remote = await write('edit', selected.id, {
                expectedRevision: selected.revision,
                definition: literal('9'),
            });
            message.textContent = 'نسخه سرور در جلسه مستقل تغییر کرد؛ ورودی محلی هنوز جایگزین نشده است.';
        });
        let finish!: () => void;
        const done = document.createElement('button');
        done.textContent = 'پایان سناریوی نسخه و تعارض';
        done.onclick = () => finish();
        panel.append(done);
        document.body.prepend(panel);
        const tick = setInterval(() => f.detectChanges(), 200);
        try {
            await new Promise<void>((r) => (finish = r));
            if (failure) throw failure;
            expect(base).toBeTruthy();
            expect(remote).toBeTruthy();
            expect(c.conflict).toBeFalse();
            expect((c.selected!.definition.expression as any).value).toBe('7');
            expect(c.selected!.financialExecution).toBeFalse();
            const saved = c.selected!;
            const before = await firstValueFrom(client.history(base!.id));
            expect((before[0] as any).result.definition.expression.value).toBe('0.125');
            expect(before.filter((x: any) => x.action === 'edit').length).toBe(0);
            const revisions = await firstValueFrom(client.history(saved.id));
            expect(revisions.some((x: any) => x.result.definition?.expression?.value === '9')).toBeTrue();
            expect(revisions.some((x: any) => x.result.definition?.expression?.value === '0.25')).toBeTrue();
            clearInterval(tick);
            f.destroy();
            TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [FormulaComponent, RouterTestingModule],
                providers: [
                    ...providers,
                    {
                        provide: ActivatedRoute,
                        useValue: { snapshot: { queryParamMap: convertToParamMap({ formula: saved.id }) } },
                    },
                ],
            }).compileComponents();
            f = TestBed.createComponent(FormulaComponent);
            f.detectChanges();
            const resumed = f.componentInstance;
            const end = Date.now() + 15000;
            while (!resumed.selected || resumed.busy) {
                if (Date.now() > end) throw Error('Resume from route timeout');
                await new Promise((r) => setTimeout(r, 50));
                f.detectChanges();
            }
            expect(resumed.selected!.revision).toBe(saved.revision);
            expect((resumed.definition.expression as any).value).toBe('7');
            VersionTransport.actor = 'unverified';
            await expectAsync(firstValueFrom(TestBed.inject(FormulaClient).read(saved.id))).toBeRejected();
        } finally {
            clearInterval(tick);
            VersionTransport.actor = 'formula-C2-test';
            panel.remove();
            f.destroy();
            TestBed.resetTestingModule();
        }
    }, 1200000);
});

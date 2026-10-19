// Dedicated isolated rehearsal only; not an application identity provider or production route.
import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { PolicyComponent } from './policy.component';
import { POLICY_UI_CATALOG } from './policy-value.component';
import { PolicyClient } from './policy.client';
import { firstValueFrom } from 'rxjs';
import { jalaliDateOnly } from '../../foundation/ui/persian-presentation';
class IsolatedFixtureTransport implements HttpInterceptor {
    static actor = 'fixture-policy-admin';
    intercept(request: HttpRequest<unknown>, next: HttpHandler) {
        const path = request.url.match(/\/(loan-policies|loan-catalog|loan-policy-reviews)(?:\/.*)?$/)?.[0];
        if (!path) throw new Error('Unexpected fixture endpoint');
        return next.handle(
            request.clone({
                url: 'http://127.0.0.1:63842' + path,
                setHeaders: { 'x-fixture-actor': IsolatedFixtureTransport.actor },
            }),
        );
    }
}
describe('Policy real HTTP/RTL isolated PostgreSQL journey', () => {
    it('creates, edits, copies, compares and displays draft-only execution gates', async () => {
        await TestBed.configureTestingModule({
            imports: [PolicyComponent, RouterTestingModule],
            providers: [{ provide: HTTP_INTERCEPTORS, useClass: IsolatedFixtureTransport, multi: true }],
        }).compileComponents();
        const fixture = TestBed.createComponent(PolicyComponent);
        fixture.detectChanges();
        const c = fixture.componentInstance;
        const ready = async (predicate: () => boolean) => {
            const deadline = Date.now() + 10000;
            while (!predicate()) {
                if (Date.now() > deadline) throw new Error('Timed out: ' + c.error);
                await new Promise((r) => setTimeout(r, 25));
                fixture.detectChanges();
            }
            fixture.detectChanges();
        };
        try {
            await ready(() => c.loaded && !!c.fields.length && !!c.types.length);
            expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();
            c.loanTypeId = c.types[0].id;
            fixture.detectChanges();
            const input = (id: string, value: string) => {
                const element = fixture.nativeElement.querySelector('#' + id) as HTMLInputElement;
                element.value = value;
                element.dispatchEvent(new Event('input', { bubbles: true }));
                fixture.detectChanges();
            };
            const click = (label: string) => {
                const button = [...fixture.nativeElement.querySelectorAll('button')].find(
                    (b: any) => b.textContent.trim() === label,
                ) as HTMLButtonElement;
                expect(button).toBeTruthy();
                button.click();
                fixture.detectChanges();
            };
            click('پیش‌نویس جدید');
            await fixture.whenStable();
            input('policy-from', jalaliDateOnly('2030-01-01'));
            input('policy-to', jalaliDateOnly('2030-12-31'));
            click('ذخیره پیش‌نویس');
            await ready(() => !c.busy && !c.editing && !!c.selected);
            const created = c.selected!;
            expect(created.lifecycle).toBe('draft');
            c.open(created);
            await ready(() => !c.loading && c.editing);
            input('policy-to', jalaliDateOnly('2031-12-31'));
            click('ذخیره پیش‌نویس');
            await ready(() => !c.busy && !c.editing);
            expect(c.selected!.revision).toBe('2');
            c.open(c.selected!, true);
            await ready(() => !c.loading && c.editing);
            click('ایجاد کپی');
            await ready(() => !c.busy && !c.editing);
            expect(c.selected!.sourceVersionId).toBe(created.id);
            expect(c.selected!.id).not.toBe(created.id);
            expect(c.selected!.lifecycle).toBe('draft');
            c.showHistory(created);
            await ready(() => c.history.length === 2);
            expect(fixture.nativeElement.textContent).toContain('انتشار و اجرای مالی مسدود');
            expect(fixture.nativeElement.querySelectorAll('pre').length).toBe(4);
            expect(c.error).toBe('');
        } finally {
            fixture.destroy();
        }
    }, 60000);
    it('round-trips multiple sections, every parameter path, CAS and authorized recovery through PostgreSQL', async () => {
        TestBed.resetTestingModule();
        IsolatedFixtureTransport.actor = 'fixture-policy-admin';
        await TestBed.configureTestingModule({
            imports: [PolicyComponent, RouterTestingModule],
            providers: [{ provide: HTTP_INTERCEPTORS, useClass: IsolatedFixtureTransport, multi: true }],
        }).compileComponents();
        const f = TestBed.createComponent(PolicyComponent),
            c = f.componentInstance,
            client = TestBed.inject(PolicyClient);
        f.detectChanges();
        const wait = async (p: () => boolean) => {
            const end = Date.now() + 15000;
            while (!p()) {
                if (Date.now() > end) throw Error('Editor integration timeout: ' + c.error);
                await new Promise((r) => setTimeout(r, 25));
                f.detectChanges();
            }
            f.detectChanges();
        };
        try {
            await wait(() => c.loaded && c.fields.length > 0 && c.types.length > 0);
            expect(c.fields.map((x) => x.key).sort()).toEqual(POLICY_UI_CATALOG.fields.map((x) => x.key).sort());
            c.loanTypeId = c.types[0].id;
            c.newDraft();
            c.effectiveFrom = '2035-01-01';
            c.effectiveTo = '2035-12-31';
            f.detectChanges();
            const seen = new Set<string>();
            for (const section of POLICY_UI_CATALOG.sections) {
                c.changeSection(section.id);
                f.detectChanges();
                for (const el of Array.from(f.nativeElement.querySelectorAll('[data-policy-key]')) as HTMLElement[])
                    seen.add(el.dataset['policyKey']!);
            }
            expect(seen.size).toBe(c.fields.length);
            const set = (key: string, value: any) => {
                c.addField(key);
                c.update(c.editor(key)!, value);
            };
            set('fixedAmount', { value: '9007199254740993.000000000100', unit: 'synthetic-unit' });
            set('supervisorApproval', false);
            set('minimumMonths', 6);
            set('maximumMonths', 24);
            set('documents', [{ documentTypeRef: 'synthetic-doc', required: true }]);
            set('pauseMonths', [{ month: 1, deductOverdue: false }]);
            set('guarantorBands', [{ ageFrom: '20.00', ageTo: '60.00', serviceFrom: '0', serviceTo: '30', count: 1 }]);
            const expected = Object.fromEntries(c.editors.map((e) => [e.field.key, c.value(e)]));
            c.changeSection('insurance');
            c.save(true);
            await wait(() => !c.busy && !c.editing);
            const created = c.selected!;
            expect(created.configuration).toEqual(expected);
            expect(created.effectiveFrom).toBe('2035-01-01');
            c.open(created);
            await wait(() => !c.busy && c.editing);
            expect(c.editor('fixedAmount')!.raw).toBe('9007199254740993.000000000100');
            const compareVersion = await firstValueFrom(
                client.write({
                    action: 'copy',
                    id: created.id,
                    key: crypto.randomUUID(),
                    body: {
                        loanTypeId: created.loanTypeId,
                        effectiveFrom: '2034-01-01',
                        effectiveTo: '2034-12-31',
                        configuration: expected,
                    },
                }),
            );
            const remote = await firstValueFrom(
                client.write({
                    action: 'edit',
                    id: created.id,
                    key: crypto.randomUUID(),
                    body: {
                        expectedRevision: created.revision,
                        effectiveFrom: created.effectiveFrom,
                        effectiveTo: created.effectiveTo,
                        configuration: { ...expected, maximumMonths: 30 },
                    },
                }),
            );
            c.update(c.editor('minimumMonths')!, 7);
            c.save(true);
            await wait(() => !c.busy && c.conflict);
            expect(c.editor('minimumMonths')!.raw).toBe('7');
            c.inspectConflict();
            await wait(() => !c.loading && !!c.remote);
            expect(c.remote!.revision).toBe(remote.revision);
            expect(c.selected!.revision).toBe(created.revision);
            // A new view/session resumes the persisted exact snapshot; stale local input was never overwritten.
            f.destroy();
            TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [PolicyComponent, RouterTestingModule],
                providers: [{ provide: HTTP_INTERCEPTORS, useClass: IsolatedFixtureTransport, multi: true }],
            }).compileComponents();
            const resumed = TestBed.createComponent(PolicyComponent),
                r = resumed.componentInstance;
            resumed.detectChanges();
            const deadline = Date.now() + 15000;
            while (!r.loaded || !r.fields.length) {
                if (Date.now() > deadline) throw Error('Resume timeout');
                await new Promise((resolve) => setTimeout(resolve, 25));
                resumed.detectChanges();
            }
            r.open(remote);
            while (r.loading) {
                await new Promise((resolve) => setTimeout(resolve, 25));
                resumed.detectChanges();
            }
            expect(r.editor('fixedAmount')!.raw).toBe('9007199254740993.000000000100');
            expect(r.editor('maximumMonths')!.raw).toBe('30');
            r.comparisonId = compareVersion.id;
            r.compare();
            while (r.loading) {
                await new Promise((resolve) => setTimeout(resolve, 25));
                resumed.detectChanges();
            }
            expect(r.comparison!.id).toBe(compareVersion.id);
            expect(r.comparisonChanges.find((x) => x.key === 'maximumMonths')?.before).toBe(24);
            // Review storage is introduced by the NEXT PostgreSQL rehearsal.
            // The same UI assertions execute in policy-manual.integration.ts only after the full schema rehearsal.
            IsolatedFixtureTransport.actor = 'untrusted';
            await expectAsync(firstValueFrom(TestBed.inject(PolicyClient).read(created.id))).toBeRejected();
            IsolatedFixtureTransport.actor = 'fixture-policy-admin';
            resumed.destroy();
        } finally {
            f.destroy();
            IsolatedFixtureTransport.actor = 'fixture-policy-admin';
            TestBed.resetTestingModule();
        }
    }, 60000);
});

// Manual isolated two-browser acceptance; this file is excluded from production routes/providers.
import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, HttpClient, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { firstValueFrom } from 'rxjs';
import { CollateralComponent } from './collateral.component';
import { CollateralClient, CollateralCommand } from './collateral.client';
import { JourneyClient } from '../application-journey/journey.client';
class IsolatedOperatorTransport implements HttpInterceptor {
    static role = 'operator-a';
    static propertyCommand: CollateralCommand | null = null;
    intercept(r: HttpRequest<unknown>, next: HttpHandler) {
        const path = r.url.match(
            /\/(application-journeys|application-collateral|collateral-catalogs|_d1-fixture)(?:\/.*)?$/,
        )?.[0];
        if (!path) throw Error('Unexpected isolated endpoint');
        if (r.method === 'POST' && path.endsWith('/property')) this.capture(r, path);
        return next.handle(
            r.clone({
                url: 'http://127.0.0.1:63842' + path,
                setHeaders: { 'x-fixture-role': IsolatedOperatorTransport.role },
            }),
        );
    }
    private capture(r: HttpRequest<unknown>, path: string) {
        IsolatedOperatorTransport.propertyCommand = {
            path: path.slice(1),
            view: 'administrator',
            key: r.headers.get('Idempotency-Key')!,
            body: JSON.parse(JSON.stringify(r.body)),
        };
    }
}
describe('D1 FINAL independent browser/operator CAS acceptance', () => {
    it('preserves both authorized edits, rejects stale update/reservation and retains atomic history', async () => {
        await TestBed.configureTestingModule({
            imports: [CollateralComponent, RouterTestingModule],
            providers: [{ provide: HTTP_INTERCEPTORS, useClass: IsolatedOperatorTransport, multi: true }],
        }).compileComponents();
        const f = TestBed.createComponent(CollateralComponent),
            c = f.componentInstance,
            api = TestBed.inject(CollateralClient),
            journeys = TestBed.inject(JourneyClient),
            http = TestBed.inject(HttpClient);
        c.view = 'administrator';
        c.referenceAdministration = false;
        f.detectChanges();
        const wait = async (fn: () => boolean) => {
            const until = Date.now() + 15000;
            while (!fn()) {
                if (Date.now() > until) throw Error('D1 fixture timeout ' + c.error);
                await new Promise((r) => setTimeout(r, 30));
                f.detectChanges();
            }
        };
        const context: any = await firstValueFrom(http.get('/_d1-fixture'));
        const load = async (app: string, property: string) => {
            const record = await firstValueFrom(journeys.read(app, 'administrator'));
            c.open(record);
            await wait(() => !c.loading && c.applicationRevision === record.revision);
            const p = c.properties.find((x) => x.id === property);
            if (!p) throw Error('Fixture property missing');
            c.selectProperty(p);
            await wait(() => !!c.detail && c.detail.property.id === property);
        };
        await wait(() => !c.loading);
        await load(context.application, context.property);
        c.showSection('property');
        const host = document.createElement('main');
        host.dir = 'rtl';
        host.style.cssText = 'padding:16px;font-family:Tahoma;background:#f4f7fb;color:#17253b';
        const toolbar = document.createElement('aside'),
            label = document.createElement('p');
        label.textContent = 'D1 FINAL / ISOLATED TEST ONLY — independent Angular instance / operator A';
        toolbar.append(label);
        const selectB = document.createElement('button');
        selectB.textContent = 'انتخاب اپراتور مستقل ب و بازخوانی اولیه';
        selectB.onclick = async () => {
            IsolatedOperatorTransport.role = 'operator-b';
            await load(context.application, context.property);
            c.showSection('property');
            label.textContent = 'D1 FINAL / ISOLATED TEST ONLY — independent Angular instance / operator B';
        };
        toolbar.append(selectB);
        const conflict = document.createElement('button');
        conflict.textContent = 'باز کردن ملک آزمون با رزرو متعارض';
        conflict.onclick = async () => {
            await load(context.conflictApplication, context.conflictProperty);
            c.showSection('mortgage');
        };
        toolbar.append(conflict);
        let done!: () => void;
        const finish = document.createElement('button');
        finish.textContent = 'پایان پذیرش این نشست و بررسی پایگاه';
        finish.onclick = () => done();
        toolbar.append(finish);
        host.append(toolbar, f.nativeElement);
        document.body.append(host);
        const interval = setInterval(() => f.detectChanges(), 100);
        try {
            await new Promise<void>((resolve) => (done = resolve));
            const detail = await firstValueFrom(api.detail(context.application, context.property, 'administrator'));
            expect(detail.property.data.provinceRef).toBe('SYNTHETIC_PROVINCE_A');
            expect(detail.property.data.ownerReference).toBe('SYNTHETIC_OWNER_B');
            expect(detail.property.revision).toBe('3');
            let events = await firstValueFrom(api.history(context.application, context.property, 'administrator'));
            expect(events.filter((e) => e.kind === 'PROPERTY').length).toBe(3);
            const command = IsolatedOperatorTransport.propertyCommand;
            expect(command).toBeTruthy();
            const replay = await firstValueFrom(api.execute(command!));
            expect(replay.id).toBe(context.property);
            events = await firstValueFrom(api.history(context.application, context.property, 'administrator'));
            expect(events.filter((e) => e.kind === 'PROPERTY').length).toBe(3);
            const readiness = await firstValueFrom(
                api.readiness(context.conflictApplication, context.conflictProperty, 'administrator'),
            );
            expect(readiness.checks.find((x) => x.id === 'usage')?.result).toBe('FAIL');
            expect(readiness.legalCompletion).toBe('NOT_ENABLED');
            IsolatedOperatorTransport.role = 'intruder';
            let denied = false;
            try {
                await firstValueFrom(api.detail(context.application, context.property, 'administrator'));
            } catch (e: any) {
                denied = e.status === 403;
            }
            expect(denied).toBeTrue();
        } finally {
            clearInterval(interval);
            f.destroy();
            host.remove();
            IsolatedOperatorTransport.role = 'operator-a';
        }
    }, 1200000);
});

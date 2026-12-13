// Test-only synthetic identity transport. Never part of production routing/providers.
import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { firstValueFrom } from 'rxjs';
import { CollateralComponent } from './collateral.component';
import { CollateralClient } from './collateral.client';
class FixtureTransport implements HttpInterceptor {
    static role = 'applicant';
    intercept(r: HttpRequest<unknown>, next: HttpHandler) {
        const path = r.url.match(/\/(application-journeys|application-collateral|collateral-catalogs)(?:\/.*)?$/)?.[0];
        if (!path) throw new Error('Unexpected isolated endpoint');
        return next.handle(
            r.clone({ url: 'http://127.0.0.1:63842' + path, setHeaders: { 'x-fixture-role': FixtureTransport.role } }),
        );
    }
}
describe('Collateral real browser/API/isolated PostgreSQL', () => {
    it('registers property, records immutable valuations, prepares only awaiting legal verification and preserves history with authorization', async () => {
        await TestBed.configureTestingModule({
            imports: [CollateralComponent, RouterTestingModule],
            providers: [{ provide: HTTP_INTERCEPTORS, useClass: FixtureTransport, multi: true }],
        }).compileComponents();
        const fixture = TestBed.createComponent(CollateralComponent),
            c = fixture.componentInstance,
            client = TestBed.inject(CollateralClient);
        fixture.detectChanges();
        const wait = async (fn: () => boolean) => {
            const end = Date.now() + 12000;
            while (!fn()) {
                if (Date.now() > end) throw new Error('Collateral browser timeout ' + c.error);
                await new Promise((r) => setTimeout(r, 25));
                fixture.detectChanges();
            }
        };
        await wait(() => c.items.length > 0 && !c.loading);
        expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();
        let target = c.items[0];
        for (const item of c.items) {
            const list = await firstValueFrom(client.list(item.id, 'applicant'));
            if (list.items.some((p) => p.data.deedNumber === 'DOCUMENT_BINDING')) {
                target = item;
                break;
            }
        }
        c.open(target);
        await wait(() => !!c.applicationRevision && !c.loading);
        c.property = {
            deedNumber: 'BROWSER_PROPERTY_' + crypto.randomUUID(),
            deedKind: 'ORIGINAL',
            provinceRef: 'SYNTHETIC_PROVINCE',
            cityRef: 'SYNTHETIC_CITY',
            sellerReference: 'SYNTHETIC_SELLER',
            ownerReference: 'SYNTHETIC_OWNER',
            documents: [],
        };
        fixture.detectChanges();
        c.saveProperty();
        await wait(() => !c.loading && !c.pending && !!c.propertyId && !!c.detail);
        const propertyId = c.propertyId!;
        expect(c.detail!.property.data.sellerReference).not.toBe(c.detail!.property.data.ownerReference);
        expect(c.propertyRevision).toBe('1');
        FixtureTransport.role = 'administrator';
        c.view = 'administrator';
        c.loadChoices();
        await wait(() => !!c.choices.appraiser?.length && !!c.choices.tariff?.length && !!c.choices.notary?.length);
        c.valuation = {
            ...c.valuation,
            appraiserId: c.choices.appraiser![0].id,
            tariffId: c.choices.tariff![0].id,
            valuationDate: '2026-10-17',
            value: { value: '100.00000000000000000001', unit: 'synthetic-unit' },
        };
        c.saveValuation();
        await wait(() => !c.loading && !c.pending && c.detail!.valuations.length === 1);
        const first = c.detail!.valuations[0];
        expect(first.recordedAt).toBe(first.pricingTimestamp);
        expect(first.feePaymentDate).toBeNull();
        expect(first.reviewAcceptance).toBe('NOT_VERIFIED');
        expect(first.reviewAcceptance).toBe('NOT_VERIFIED');
        expect(first.reviewAcceptance).toBe('NOT_VERIFIED');
        expect(first.data.value.value).toBe('100.00000000000000000001');
        c.saveValuation();
        await wait(() => !c.loading && !c.pending && c.detail!.valuations.length === 2);
        const latest = c.detail!.valuations[0];
        expect(latest.id).not.toBe(first.id);
        c.check();
        await wait(() => !!c.readiness && c.readiness.valuationId === latest.id);
        expect(c.readiness!.checks.some((x) => x.id === 'document-DEED' && x.result === 'BLOCKED')).toBeTrue();
        expect(c.readiness!.legalCompletion).toBe('NOT_ENABLED');
        c.mortgage = {
            ...c.mortgage,
            valuationId: latest.id,
            mortgageDate: '2026-10-17',
            agreementReference: 'SYNTHETIC_BROWSER_UNVERIFIED_AGREEMENT',
            permitReference: 'SYNTHETIC_BROWSER_UNVERIFIED_PERMIT',
            notaryId: c.choices.notary![0].id,
        };
        c.prepare();
        await wait(() => !c.loading && !c.pending && c.detail!.preparations.length === 1);
        expect(c.detail!.preparations[0].state).toBe('AWAITING_EXTERNAL_VERIFICATION');
        expect(c.detail!.preparations[0].legalCompletion).toBe('NOT_ENABLED');
        c.history();
        await wait(() => c.events.length >= 4);
        expect(c.events.some((x) => x.kind === 'PROPERTY')).toBeTrue();
        expect(c.events.filter((x) => x.kind === 'VALUATION').length).toBe(2);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('آماده‌سازی به معنی پذیرش بانکی یا ترهین قانونی نیست');
        FixtureTransport.role = 'intruder';
        let denied = false;
        try {
            await firstValueFrom(client.detail(target.id, propertyId, 'applicant'));
        } catch (e: any) {
            denied = e.status === 403;
        }
        expect(denied).toBeTrue();
        fixture.destroy();
    }, 60000);
});

// Isolated manual Chromium harness for the MAIN component. Not a production route/provider.
import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { firstValueFrom } from 'rxjs';
import { CollateralComponent } from './collateral.component';
import { CollateralClient } from './collateral.client';
class FixtureTransport implements HttpInterceptor {
    static role='administrator';
    intercept(request:HttpRequest<unknown>,next:HttpHandler) {
        const path=request.url.match(/\/(application-journeys|application-collateral|collateral-catalogs)(?:\/.*)?$/)?.[0];
        if(!path) throw Error('Unexpected isolated endpoint');
        return next.handle(request.clone({url:'http://127.0.0.1:63842'+path,setHeaders:{'x-fixture-role':FixtureTransport.role}}));
    }
}
describe('D1 manual MAIN collateral workspace / isolated API / PostgreSQL',()=>{
    it('persists exact valuation, preserves history, local edits and legal blockers',async()=>{
        await TestBed.configureTestingModule({imports:[CollateralComponent,RouterTestingModule],providers:[{provide:HTTP_INTERCEPTORS,useClass:FixtureTransport,multi:true}]}).compileComponents();
        const f=TestBed.createComponent(CollateralComponent),c=f.componentInstance,api=TestBed.inject(CollateralClient);
        c.view='administrator';c.referenceAdministration=false;
        f.detectChanges();
        const wait=async(fn:()=>boolean)=>{const end=Date.now()+20000;while(!fn()){if(Date.now()>end)throw Error('Fixture timeout: '+c.error);await new Promise(r=>setTimeout(r,30));f.detectChanges();}};
        await wait(()=>!c.loading && c.items.length>0);
        c.open(c.items[0]);await wait(()=>!!c.applicationRevision && !c.loading && !!c.choices.tariff?.length);
        const tariff=c.choices.tariff![0];
        c.property={deedNumber:'D1_MANUAL_'+crypto.randomUUID(),deedKind:'ORIGINAL',provinceRef:'SYNTHETIC_PROVINCE',cityRef:tariff.data.cityRef,sellerReference:'SYNTHETIC_SELLER',ownerReference:'SYNTHETIC_OWNER',documents:[]};
        c.saveProperty();await wait(()=>!!c.propertyId && !!c.detail && !c.pending && !c.loading);
        c.showSection('valuations');
        const host=document.createElement('main');host.dir='rtl';host.style.cssText='font-family:Tahoma,sans-serif;padding:16px;background:#f5f7fa;color:#18253c';
        const label=document.createElement('p');label.textContent='D1 — ISOLATED TEST / SYNTHETIC DATA — MAIN Angular component → real API → PostgreSQL';host.append(label,f.nativeElement);document.body.append(host);
        let finish!:()=>void;
        const done=document.createElement('button');done.textContent='پایان بررسی دستی و کنترل شواهد';done.style.cssText='padding:14px;margin:16px';host.append(done);
        const tick=setInterval(()=>f.detectChanges(),150);
        try {
            await new Promise<void>(resolve=>{finish=resolve;done.onclick=resolve as any;});
            await wait(()=>!c.loading && !c.pending);
            const persisted=await firstValueFrom(api.detail(c.selected!.id,c.propertyId!,'administrator'));
            expect(persisted.valuations.length).toBeGreaterThanOrEqual(1);
            expect(persisted.valuations[0].data.value.value).toBe('100.00000000000000000001');
            expect(persisted.valuations[0].data.valuationDate).toBe('2026-10-23');
            expect(persisted.valuations[0].reviewAcceptance).toBe('NOT_VERIFIED');
            const readiness=await firstValueFrom(api.readiness(c.selected!.id,c.propertyId!,'administrator'));
            expect(readiness.legalCompletion).toBe('NOT_ENABLED');
            expect(readiness.checks.find(x=>x.id==='value')!.result).toBe('BLOCKED');
            const history=await firstValueFrom(api.history(c.selected!.id,c.propertyId!,'administrator'));
            expect(history.some(x=>x.kind==='VALUATION')).toBeTrue();
            FixtureTransport.role='intruder';
            let denied=false;try{await firstValueFrom(api.detail(c.selected!.id,c.propertyId!,'administrator'));}catch(e:any){denied=e.status===403;}
            expect(denied).toBeTrue();
        } finally {clearInterval(tick);FixtureTransport.role='administrator';f.destroy();host.remove();}
    },1200000);
});

// Dedicated isolated end-to-end rehearsal only. No production identity or synthetic fallback provider.
import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS,HttpClient,HttpHandler,HttpInterceptor,HttpRequest } from '@angular/common/http';
import { ActivatedRoute,convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { firstValueFrom } from 'rxjs';
import { PolicyReviewComponent } from './policy-review.component';
class ReviewFixtureTransport implements HttpInterceptor{intercept(request:HttpRequest<unknown>,next:HttpHandler){const path=request.url.match(/\/(loan-policy-reviews|loan-policies)(?:\/.*)?$/)?.[0];if(!path)throw new Error('Unexpected fixture endpoint');return next.handle(request.clone({url:'http://127.0.0.1:63842'+path,setHeaders:{'x-fixture-actor':'review-A'}}));}}
describe('Policy review actual RTL/API/PostgreSQL journey',()=>{
 it('validates, simulates blocked finance, assesses readiness and saves evidence without approval',async()=>{
  const route={snapshot:{paramMap:convertToParamMap({})}};
  await TestBed.configureTestingModule({imports:[PolicyReviewComponent,RouterTestingModule],providers:[{provide:ActivatedRoute,useValue:route},{provide:HTTP_INTERCEPTORS,useClass:ReviewFixtureTransport,multi:true}]}).compileComponents();
  const page=await firstValueFrom(TestBed.inject(HttpClient).get<any>('http://127.0.0.1:63842/loan-policies',{params:{limit:'1'}}));route.snapshot.paramMap=convertToParamMap({id:page.items[0].id});
  const fixture=TestBed.createComponent(PolicyReviewComponent);fixture.detectChanges();const c=fixture.componentInstance;
  const ready=async(predicate:()=>boolean)=>{const end=Date.now()+10000;while(!predicate()){if(Date.now()>end)throw new Error('Timed out: '+c.error);await new Promise(r=>setTimeout(r,25));fixture.detectChanges();}fixture.detectChanges();};
  const input=(id:string,value:string)=>{const element=fixture.nativeElement.querySelector('#'+id) as HTMLInputElement;element.value=value;element.dispatchEvent(new Event('input'));fixture.detectChanges();};
  const click=(label:string)=>{const element=[...fixture.nativeElement.querySelectorAll('button')].find((b:any)=>b.textContent.trim()===label) as HTMLButtonElement;expect(element).toBeTruthy();element.click();fixture.detectChanges();};
  try{
   await ready(()=>!!c.policy&&!c.loading&&c.historyLoaded);expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();input('review-date','2026-01-01');await fixture.whenStable();click('اعتبارسنجی قانون');await ready(()=>!c.busy&&c.result?.kind==='validate');expect(c.result!.structuralStatus).toBe('VALID');
   input('review-applicant','{"age":"60"}');click('اجرای پیش‌نمایش ایمن');await ready(()=>!c.busy&&c.result?.kind==='simulate');const simulationId=c.result!.reviewId;expect((c.result!['financialCalculations'] as any).installments).toBeNull();expect((c.result!['externalData'] as any).hr).toBe('MISSING');
   await ready(()=>c.history.some(h=>h.id===simulationId));click('آمادگی بررسی');await ready(()=>!c.busy&&c.result?.kind==='readiness');expect(c.result!['organizationalReviewReady']).toBe(false);
   c.toggleSimulation(simulationId);input('review-rationale','دلیل کاملاً مصنوعی برای آزمون بسته شواهد');click('تولید بسته شواهد بدون تأیید');await ready(()=>!c.busy&&c.result?.kind==='evidence');expect(c.result!['constitutesApproval']).toBe(false);expect((c.result!['simulationEvidence'] as any[]).length).toBe(1);expect(c.error).toBe('');expect(fixture.nativeElement.textContent).toContain('فعال‌سازی و اجرای مالی مسدود');
  }finally{fixture.destroy();}
 },25000); // The bounded real-browser waits may exceed Jasmine's default 5s; assertions are unchanged.
});

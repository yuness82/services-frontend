/** Explicit manual Chromium test only. Actual production component and HTTP; isolated PostgreSQL synthetic authority. */
import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS,HttpHandler,HttpInterceptor,HttpRequest } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { FormulaComponent } from './formula.component';
class ManualFormulaTransport implements HttpInterceptor{
 intercept(r:HttpRequest<unknown>,next:HttpHandler){const p=r.url.match(/\/formula-definitions(?:\/.*)?$/)?.[0];if(!p)throw Error('Unexpected fixture endpoint');return next.handle(r.clone({url:'http://127.0.0.1:63842'+p,setHeaders:{'x-fixture-actor':'formula-C1-test'}}));}
}
describe('Manual formula C1 actual API/PostgreSQL walkthrough',()=>{
 it('builds and validates a saved expression with exact synthetic preview through the real UI',async()=>{
  await TestBed.configureTestingModule({imports:[FormulaComponent,RouterTestingModule],providers:[{provide:HTTP_INTERCEPTORS,useClass:ManualFormulaTransport,multi:true}]}).compileComponents();
  const f=TestBed.createComponent(FormulaComponent);f.detectChanges();
  const note=document.createElement('aside');note.dir='rtl';note.style.cssText='padding:1rem;background:#fff2c6;color:#26364d';note.textContent='TEST ONLY — فرانت‌اند اصلی / API واقعی / PostgreSQL ایزوله؛ هویت و داده مصنوعی، بدون تصویب بانکی';
  const done=document.createElement('button');done.textContent='پایان آزمون واقعی فرمول';note.append(done);document.body.prepend(note);
  const tick=setInterval(()=>f.detectChanges(),200);
  try{await new Promise<void>(resolve=>done.onclick=()=>resolve());const c=f.componentInstance;
   expect(c.selected).toBeTruthy();expect(c.selected!.definition.expression.kind).toBe('binary');
   expect(c.result?.preview?.result?.value).toBe('4');expect(c.result?.financialExecution).toBe(false);
   expect(c.result?.formulaSnapshot?.id).toBe(c.selected!.id);expect(c.result?.formulaSnapshot?.revision).toBe(c.selected!.revision);
   expect(c.resultIsStale).toBeFalse();expect(c.requiredInputs.variables.map(v=>v.id)).toEqual(['installmentNumber']);
  }finally{clearInterval(tick);note.remove();f.destroy();TestBed.resetTestingModule();}
 },1200000);
});

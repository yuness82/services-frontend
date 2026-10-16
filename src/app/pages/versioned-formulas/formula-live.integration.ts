// Isolated PostgreSQL/browser rehearsal only. Never registered in application providers.
import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS,HttpHandler,HttpInterceptor,HttpRequest } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { FormulaComponent } from './formula.component';
class FormulaFixtureTransport implements HttpInterceptor{
 intercept(request:HttpRequest<unknown>,next:HttpHandler){const path=request.url.match(/\/formula-definitions(?:\/.*)?$/)?.[0];if(!path)throw new Error('Unexpected test endpoint');return next.handle(request.clone({url:'http://127.0.0.1:63842'+path,setHeaders:{'x-fixture-actor':'formula-A'}}));}
}
describe('Formula RTL actual API/PostgreSQL',()=>{
 it('creates an AST through the editor and stores reproducible synthetic preview',async()=>{
  await TestBed.configureTestingModule({imports:[FormulaComponent,RouterTestingModule],providers:[{provide:HTTP_INTERCEPTORS,useClass:FormulaFixtureTransport,multi:true}]}).compileComponents();const fixture=TestBed.createComponent(FormulaComponent),c=fixture.componentInstance;fixture.detectChanges();
  const ready=async(predicate:()=>boolean)=>{const until=Date.now()+10000;while(!predicate()){if(Date.now()>until)throw new Error('Fixture timeout: '+c.error);await new Promise(r=>setTimeout(r,25));fixture.detectChanges();}};
  const click=(label:string)=>{const button=[...fixture.nativeElement.querySelectorAll('button')].find((b:any)=>b.textContent.trim()===label) as HTMLButtonElement;expect(button).toBeTruthy();button.click();fixture.detectChanges();};
  try{await ready(()=>!c.loading&&c.purposes.length===18);expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();const input=fixture.nativeElement.querySelector('loan-expression-editor input') as HTMLInputElement;input.value='0.125';input.dispatchEvent(new Event('input'));await fixture.whenStable();click('ذخیره پیش‌نویس');await ready(()=>!!c.selected&&!c.busy&&!c.loading);expect(c.selected!.definition.expression.kind).toBe('literal');click('آزمایش نسخه ذخیره‌شده');await ready(()=>!c.busy&&!!(c.output as any)?.preview);expect((c.output as any).preview.result.value).toBe('0.125');expect((c.output as any).financialExecution).toBe(false);expect((c.output as any).formulaSnapshot.revision).toBe('1');expect(c.error).toBe('');}finally{fixture.destroy();}
 },15000); // Real browser/network rehearsal has a bounded 10s wait; Jasmine must allow it to report its own diagnostics.
});

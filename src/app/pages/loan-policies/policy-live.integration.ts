// Dedicated isolated rehearsal only; not an application identity provider or production route.
import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS,HttpHandler,HttpInterceptor,HttpRequest } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { PolicyComponent } from './policy.component';
class IsolatedFixtureTransport implements HttpInterceptor{
 intercept(request:HttpRequest<unknown>,next:HttpHandler){const path=request.url.match(/\/(loan-policies|loan-catalog)(?:\/.*)?$/)?.[0];if(!path)throw new Error('Unexpected fixture endpoint');return next.handle(request.clone({url:'http://127.0.0.1:63842'+path,setHeaders:{'x-fixture-actor':'fixture-policy-admin'}}));}
}
describe('Policy real HTTP/RTL isolated PostgreSQL journey',()=>{
 it('creates, edits, copies, compares and displays draft-only execution gates',async()=>{
  await TestBed.configureTestingModule({imports:[PolicyComponent,RouterTestingModule],providers:[{provide:HTTP_INTERCEPTORS,useClass:IsolatedFixtureTransport,multi:true}]}).compileComponents();
  const fixture=TestBed.createComponent(PolicyComponent);fixture.detectChanges();const c=fixture.componentInstance;
  const ready=async(predicate:()=>boolean)=>{const deadline=Date.now()+10000;while(!predicate()){if(Date.now()>deadline)throw new Error('Timed out: '+c.error);await new Promise(r=>setTimeout(r,25));fixture.detectChanges();}fixture.detectChanges();};
  try{
   await ready(()=>c.loaded&&!!c.fields.length&&!!c.types.length);expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();c.loanTypeId=c.types[0].id;fixture.detectChanges();
   const input=(id:string,value:string)=>{const element=fixture.nativeElement.querySelector('#'+id) as HTMLInputElement;element.value=value;element.dispatchEvent(new Event('input'));fixture.detectChanges();};
   const click=(label:string)=>{const button=[...fixture.nativeElement.querySelectorAll('button')].find((b:any)=>b.textContent.trim()===label) as HTMLButtonElement;expect(button).toBeTruthy();button.click();fixture.detectChanges();};
   click('پیش‌نویس جدید');await fixture.whenStable();input('policy-from','2030-01-01');input('policy-to','2030-12-31');click('ذخیره پیش‌نویس');await ready(()=>!c.busy&&!c.editing&&!!c.selected);
   const created=c.selected!;expect(created.lifecycle).toBe('draft');c.open(created);await ready(()=>!c.loading&&c.editing);input('policy-to','2031-12-31');click('ذخیره پیش‌نویس');await ready(()=>!c.busy&&!c.editing);expect(c.selected!.revision).toBe('2');
   c.open(c.selected!,true);await ready(()=>!c.loading&&c.editing);click('ایجاد کپی');await ready(()=>!c.busy&&!c.editing);expect(c.selected!.sourceVersionId).toBe(created.id);expect(c.selected!.id).not.toBe(created.id);expect(c.selected!.lifecycle).toBe('draft');
   c.showHistory(created);await ready(()=>c.history.length===2);expect(fixture.nativeElement.textContent).toContain('انتشار و اجرای مالی مسدود');expect(fixture.nativeElement.querySelectorAll('pre').length).toBe(4);expect(c.error).toBe('');
  }finally{fixture.destroy();}
 });
});

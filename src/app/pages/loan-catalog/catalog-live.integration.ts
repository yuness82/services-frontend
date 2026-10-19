// Dedicated real-browser/PostgreSQL rehearsal. Explicit --include and test config required.
// Synthetic authorization header exists ONLY here and in the isolated server fixture.
import { TestBed } from '@angular/core/testing';
import { HttpEvent,HttpHandler,HttpInterceptor,HttpRequest,HTTP_INTERCEPTORS } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable,of,firstValueFrom } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { CatalogComponent } from './catalog.component';
import { CATALOG_API_URL,CatalogClient } from './catalog.client';
@Injectable()class FixtureAuthorization implements HttpInterceptor{intercept(r:HttpRequest<unknown>,next:HttpHandler):Observable<HttpEvent<unknown>>{return next.handle(r.clone({setHeaders:{'x-fixture-actor':'fixture-admin'}}));}}
describe('Actual Angular -> NestJS -> isolated PostgreSQL catalog',()=>{
 async function ready(check:()=>boolean){const end=Date.now()+10000;while(!check()){if(Date.now()>end)throw new Error('Asynchronous catalog UI did not settle');await new Promise(resolve=>setTimeout(resolve,25));}}
 async function mount(kind:'groups'|'types'){
  await TestBed.configureTestingModule({imports:[CatalogComponent,RouterTestingModule],providers:[{provide:CATALOG_API_URL,useValue:'http://127.0.0.1:63842/'},{provide:HTTP_INTERCEPTORS,useClass:FixtureAuthorization,multi:true},{provide:ActivatedRoute,useValue:{data:of({catalogKind:kind})}}]}).compileComponents();
  const f=TestBed.createComponent(CatalogComponent);f.detectChanges();await f.whenStable();f.detectChanges();expect(f.componentInstance.error).toBe('');return f;
 }
 it('creates group/type through RTL forms, persists a versioned circular and deactivates without losing history',async()=>{
  let f=await mount('groups');const c=f.componentInstance;c.newRecord();f.detectChanges();await f.whenStable();
  const input=(id:string,value:string)=>{const node=f.nativeElement.querySelector('#'+id);node.value=value;node.dispatchEvent(new Event('input',{bubbles:true}));};
  input('catalog-code','UI-GROUP');input('catalog-title','گروه آزمون مرورگر واقعی');f.detectChanges();await f.whenStable();f.nativeElement.querySelector('form fieldset button[type="submit"]').click();await f.whenStable();f.detectChanges();
  expect(c.message).toContain('ثبت شد');expect(c.selected?.id).toBeTruthy();const groupId=c.selected!.id;expect(f.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();
  input('catalog-title','گروه ویرایش‌شده آزمون مرورگر');f.detectChanges();await f.whenStable();
  expect(c.edits?.dirty).toBeTrue();c.save(true);await ready(()=>!c.busy);f.detectChanges();
  expect((await firstValueFrom(TestBed.inject(CatalogClient).read('groups',groupId))).title).toBe('گروه ویرایش‌شده آزمون مرورگر');
  expect((await firstValueFrom(TestBed.inject(CatalogClient).history('groups',groupId))).length).toBe(2);
  expect(c.edits?.dirty).toBeFalse();f.destroy();TestBed.resetTestingModule();
  f=await mount('types');const typePage=f.componentInstance;typePage.newRecord();typePage.fields={code:'UI-TYPE',title:'نوع آزمون مرورگر واقعی',groupId,debtCodeRef:'fixture-debt-A'};f.detectChanges();await f.whenStable();f.detectChanges();f.nativeElement.querySelector('form fieldset button[type="submit"]').click();await f.whenStable();f.detectChanges();expect(typePage.message).toContain('ثبت شد');const typeId=typePage.selected!.id;
  await ready(()=>!typePage.busy);typePage.doc={kind:'notice',title:'اطلاعیه آزمون واقعی',documentRef:'fixture-document'};typePage.attach(true);await ready(()=>!typePage.busy);f.detectChanges();expect(typePage.documents.length).toBe(1);
  const client=TestBed.inject(CatalogClient);const blob=await firstValueFrom(client.download(typeId,typePage.documents[0].id));expect(blob.size).toBeGreaterThan(0);
  spyOn(window,'confirm').and.returnValue(true);typePage.changeState(typePage.selected!);await ready(()=>!typePage.busy);f.detectChanges();expect((await firstValueFrom(client.read('types',typeId))).active).toBeFalse();expect((await firstValueFrom(client.history('types',typeId))).length).toBe(3);
  f.destroy();TestBed.resetTestingModule();
 },60000);
});

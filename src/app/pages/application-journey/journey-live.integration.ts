// Isolated browser transport only; never registered in production.
import { TestBed } from '@angular/core/testing';import { HTTP_INTERCEPTORS,HttpHandler,HttpInterceptor,HttpRequest } from '@angular/common/http';import { RouterTestingModule } from '@angular/router/testing';import { JourneyComponent } from './journey.component';
import { Component } from '@angular/core';import { Router,RouterModule } from '@angular/router';import { By } from '@angular/platform-browser';import { of } from 'rxjs';
import { DashboardComponent } from '../dashboard/dashboard.component';import { MenuService } from '../../layout/menu/app.menu.service';
@Component({standalone:true,imports:[RouterModule],template:'<router-outlet></router-outlet>'})class DashboardJourneyHost{}
class JourneyFixtureTransport implements HttpInterceptor{static role='applicant';intercept(r:HttpRequest<unknown>,next:HttpHandler){const path=r.url.match(/\/application-journeys(?:\/.*)?$/)?.[0];if(!path)throw new Error('Unexpected fixture endpoint');return next.handle(r.clone({url:'http://127.0.0.1:63842'+path,setHeaders:{'x-fixture-role':JourneyFixtureTransport.role}}));}}
describe('Application actual RTL/API/PostgreSQL actors',()=>{it('resumes, independently consents as guarantor/manager and confirms only technical completion',async()=>{
 await TestBed.configureTestingModule({imports:[JourneyComponent,RouterTestingModule],providers:[{provide:HTTP_INTERCEPTORS,useClass:JourneyFixtureTransport,multi:true}]}).compileComponents();const fixture=TestBed.createComponent(JourneyComponent),c=fixture.componentInstance;fixture.detectChanges();
 const ready=async(p:()=>boolean)=>{const end=Date.now()+10000;while(!p()){if(Date.now()>end)throw new Error('Journey timeout: '+c.error);await new Promise(r=>setTimeout(r,25));fixture.detectChanges();}};const click=(label:string)=>{const b=[...fixture.nativeElement.querySelectorAll('button')].find((b:any)=>b.textContent.trim()===label) as HTMLButtonElement;expect(b).toBeTruthy();b.click();fixture.detectChanges();};
 try{await ready(()=>!c.loading&&c.items.length>0);const id=c.items[0].id;c.open(id);await ready(()=>!!c.selected&&!c.loading);expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();expect(c.selected!.subject.employeeRef).not.toBe(c.selected!.subject.beneficiaryRef);
  JourneyFixtureTransport.role='replacement';c.view='guarantor';c.switchView();await ready(()=>!c.loading&&c.items.length>0);c.open(id);await ready(()=>!!c.selected&&!c.loading);expect(c.selected!.subject).toBeUndefined();click('پذیرش ضمانت خودم');await ready(()=>!c.busy&&c.selected?.guaranteeRequests?.some(g=>g.decisionMaterialRevision===c.selected!.materialRevision)===true);
  JourneyFixtureTransport.role='manager';c.view='manager';c.switchView();await ready(()=>!c.loading&&c.items.length>0);c.open(id);await ready(()=>!!c.selected&&!c.loading);click('تأیید مرحله مدیر');await ready(()=>!c.busy&&c.selected?.managerDecision?.materialRevision===c.selected?.materialRevision);
  JourneyFixtureTransport.role='applicant';c.view='applicant';c.switchView();await ready(()=>!c.loading&&c.items.length>0);c.open(id);await ready(()=>!!c.selected&&!c.loading);click('بازبینی نهایی پیش از ارسال');await ready(()=>!c.busy&&c.selected?.state==='PRE_SUBMISSION_REVIEW');click('تأیید فنی متقاضی؛بدون ارسال رسمی');await ready(()=>!c.busy&&c.selected?.state==='TECHNICALLY_CONFIRMED');expect(c.selected!.officialApplicationNumber).toBeNull();expect(c.selected!.financialObligation).toBeFalse();expect(c.selected!.readiness.officialSubmission).toBe('BLOCKED');expect(c.error).toBe('');
 }finally{fixture.destroy();JourneyFixtureTransport.role='applicant';}
},25000);});

describe('Dashboard actual API navigation',()=>{it('opens a persisted authorized application through the dashboard resume link',async()=>{
 TestBed.resetTestingModule();JourneyFixtureTransport.role='applicant';
 await TestBed.configureTestingModule({imports:[DashboardJourneyHost,DashboardComponent,JourneyComponent,RouterTestingModule.withRoutes([{path:'dashboard',component:DashboardComponent},{path:'loan/applications',component:JourneyComponent}])],providers:[{provide:HTTP_INTERCEPTORS,useClass:JourneyFixtureTransport,multi:true},{provide:MenuService,useValue:{getCurrentMenu:()=>of(null)}}]}).compileComponents();
 const f=TestBed.createComponent(DashboardJourneyHost),router=TestBed.inject(Router);f.detectChanges();await router.navigateByUrl('/dashboard');
 const wait=async(p:()=>boolean)=>{const end=Date.now()+10000;while(!p()){if(Date.now()>end)throw Error('Dashboard persistent resume timeout');await new Promise(r=>setTimeout(r,25));f.detectChanges();}};
 try{
  await wait(()=>!!f.nativeElement.querySelector('a[href*="application="]'));
  const link=f.nativeElement.querySelector('a[href*="application="]') as HTMLAnchorElement;link.click();
  await wait(()=>{const c=f.debugElement.query(By.directive(JourneyComponent))?.componentInstance;return !!c?.selected&&!c.loading;});
  const c=f.debugElement.query(By.directive(JourneyComponent)).componentInstance as JourneyComponent;
  expect(router.url).toContain('application='+c.selected!.id);expect(c.selected!.officialApplicationNumber).toBeNull();expect(c.selected!.financialObligation).toBeFalse();expect(f.nativeElement.querySelector('nav[aria-label="مراحل پرونده"]')).toBeTruthy();
 }finally{f.destroy();TestBed.resetTestingModule();}
},25000);});

/** Synthetic visual fixtures, NOT real IAM/HR integration. Actual APIs are verified by existing PG rehearsals. */
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule,HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { DashboardComponent } from '../../pages/dashboard/dashboard.component';
import { JourneyComponent } from '../../pages/application-journey/journey.component';
import { AssessmentComponent } from '../../pages/application-assessment/assessment.component';
import { PolicyComponent } from '../../pages/loan-policies/policy.component';
import { FormulaComponent } from '../../pages/versioned-formulas/formula.component';
import { CollateralComponent } from '../../pages/collateral/collateral.component';
import { MenuService } from '../../layout/menu/app.menu.service';

const row:any={id:'11111111-1111-4111-8111-111111111111',revision:'3',materialRevision:'2',state:'CORRECTION_REQUIRED',loanTypeRef:'SYNTHETIC-LOAN-01',viewer:'applicant',officialApplicationNumber:null,financialObligation:false,subject:{employeeRef:'SYNTHETIC-EMPLOYEE',applicantRef:'SYNTHETIC-APPLICANT',beneficiaryRef:'SYNTHETIC-BENEFICIARY',regionRef:'SYNTHETIC-REGION'},policyReference:null,guarantors:[],terms:{},readiness:{technicalReady:false,transitionBlockers:['مدارک مورد نیاز کامل نشده است'],officialSubmissionBlockers:['قرارداد معتبر IAM و منابع انسانی در دسترس نیست']}};
describe('RE-UIUX-01 actual Chromium visual fixture evidence',()=>{
  jasmine.DEFAULT_TIMEOUT_INTERVAL=60000;
  async function bridge(path:string){const response=await fetch('http://127.0.0.1:63843/'+path);if(!response.ok)throw Error(await response.text());}
  async function render(type:any,name:string,width=1440,dark=false,prepare?:(c:any)=>void){
    await bridge('viewport?width='+width);
    document.documentElement.dir='rtl';document.documentElement.lang='fa';document.documentElement.dataset['loanTheme']=dark?'dark':'light';
    await TestBed.configureTestingModule({imports:[type,HttpClientTestingModule,RouterTestingModule],providers:[{provide:MenuService,useValue:{getCurrentMenu:()=>of(null)}}]}).compileComponents();
    const f=TestBed.createComponent<any>(type);f.detectChanges();const http=TestBed.inject(HttpTestingController);
    for(const req of http.match(()=>true)){
      if(req.request.url.endsWith('/fields'))req.flush({fields:[{key:'amount.minimum',label:'حداقل مبلغ',line:130,shape:'decimal'}],activationGates:['Q07']});
      else if(req.request.url.endsWith('/catalog'))req.flush({variables:[],purposes:['total-loan'],categories:[{id:'total-loan',label:'مبلغ کل وام'}]});
      else req.flush({items:req.request.url.endsWith('/application-journeys')?[row]:[],hasMore:false});
    }
    if(prepare)prepare(f.componentInstance);
    f.detectChanges();
    const element=f.nativeElement as HTMLElement;
    Object.assign(element.style,{position:'fixed',inset:'0',zIndex:'10000',overflow:'auto',padding:width<600?'12px':'28px',background:'var(--loan-bg)'});
    const label=document.createElement('div');label.className='security-notice';label.textContent='محیط آزمون تصویری — داده و هویت مصنوعی؛ بدون مجوز عملیات بانکی';element.prepend(label);
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));await document.fonts.ready;
    if(name==='employee-journey')element.querySelector('loan-workflow-progress')?.scrollIntoView({block:'start'});
    if(name==='policy-editor')element.querySelector('form')?.scrollIntoView({block:'start'});
    expect(window.innerWidth).toBe(width);
    expect(element.querySelector('h1')).toBeTruthy();expect(element.scrollWidth).toBeLessThanOrEqual(element.clientWidth+1);
    const unnamed=Array.from(element.querySelectorAll('button')).filter(b=>!b.textContent?.trim()&&!b.getAttribute('aria-label'));expect(unnamed.length).toBe(0);
    await bridge('capture?name='+name);f.destroy();http.verify();TestBed.resetTestingModule();
  }
  it('captures the authorized-data dashboard layout',async()=>render(DashboardComponent,'dashboard'));
  it('captures application journey with explicit blockers and separate beneficiary',async()=>render(JourneyComponent,'employee-journey',1440,false,c=>{c.selected=row;}));
  it('captures loan-office assessment worklist',async()=>render(AssessmentComponent,'application-worklist'));
  it('captures actual policy draft editor',async()=>render(PolicyComponent,'policy-editor',1440,false,c=>{c.loanTypeId=row.loanTypeRef;c.newDraft();}));
  it('captures actual typed formula editor',async()=>render(FormulaComponent,'formula-editor'));
  it('captures collateral worklist without claiming legal verification',async()=>render(CollateralComponent,'collateral-management'));
  it('checks dark dashboard layout',async()=>render(DashboardComponent,'dashboard-dark',1440,true));
  it('checks tablet dashboard layout',async()=>render(DashboardComponent,'dashboard-tablet',768));
  it('checks mobile dashboard layout without horizontal clipping',async()=>render(DashboardComponent,'dashboard-mobile',390));
});

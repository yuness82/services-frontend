import { TestBed,ComponentFixture } from '@angular/core/testing';
import { HttpClientTestingModule,HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MyDraftsComponent } from './my-drafts.component';
import { developmentRoutes } from '../../foundation/navigation/development-routes';
import { By } from '@angular/platform-browser';
import { DynamicFilterComponent } from '../../components/dynamic-filter/dynamic-filter.component';
describe('My Drafts RTL and persistent recovery client',()=>{
  let fixture:ComponentFixture<MyDraftsComponent>;let http:HttpTestingController;
  const id='11111111-1111-4111-8111-111111111111',key='22222222-2222-4222-8222-222222222222';
  const item={id,notes:'',revision:'3',archivedAt:null,lifecycle:'draft',loanTypeRef:'fixture-product',lastOperationId:key};
  const list=(r:{url:string})=>r.url.endsWith('/application-drafts');
  beforeEach(async()=>{await TestBed.configureTestingModule({imports:[MyDraftsComponent,HttpClientTestingModule,RouterTestingModule]}).compileComponents();fixture=TestBed.createComponent(MyDraftsComponent);http=TestBed.inject(HttpTestingController);fixture.detectChanges();});
  afterEach(()=>{fixture.destroy();http.verify();});
  it('lists server-owned drafts with RTL, revision and resume link',()=>{
    const r=http.expectOne(list);expect(r.request.params.get('state')).toBe('active');r.flush({items:[item],offset:0,limit:20,hasMore:true});fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();expect(fixture.nativeElement.textContent).toContain('بازکردن و ادامه');expect(fixture.nativeElement.querySelector('a').getAttribute('href')).toContain(id);
  });
  it('filters and paginates without client actor or ownership parameters',()=>{
    http.expectOne(list).flush({items:[item],offset:0,limit:20,hasMore:true});const c=fixture.componentInstance;c.state='all';c.product='fixture-product';c.load(20);
    const r=http.expectOne(list);expect(r.request.params.get('offset')).toBe('20');expect(r.request.params.get('loanTypeRef')).toBe('fixture-product');expect(r.request.params.has('actorRef')).toBeFalse();r.flush({items:[],offset:20,limit:20,hasMore:false});
  });
  it('uses the shared filter and resets paging with optional product omitted',()=>{
    http.expectOne(list).flush({items:[],offset:20,limit:20,hasMore:false});
    const filter=fixture.debugElement.query(By.directive(DynamicFilterComponent)).componentInstance as DynamicFilterComponent;
    filter.onFilterForm.emit({state:'archived',product:'fixture-product'});
    const request=http.expectOne(list);expect(request.request.params.get('offset')).toBe('0');
    expect(request.request.params.get('state')).toBe('archived');
    expect(request.request.params.get('loanTypeRef')).toBe('fixture-product');
    request.flush({items:[],offset:0,limit:20,hasMore:false});
    filter.onFormReset.emit({});
    const reset=http.expectOne(list);expect(reset.request.params.get('state')).toBe('active');
    expect(reset.request.params.has('loanTypeRef')).toBeFalse();
    reset.flush({items:[],offset:0,limit:20,hasMore:false});
  });
  it('shows archived records as preserved history',()=>{
    http.expectOne(list).flush({items:[{...item,lifecycle:'archived',archivedAt:'2026-10-16T00:00:00Z'}],offset:0,limit:20,hasMore:false});fixture.detectChanges();expect(fixture.nativeElement.textContent).toContain('مشاهده سابقه');
  });
  it('empty state and denied list do not substitute synthetic records',()=>{
    http.expectOne(list).flush({items:[],offset:0,limit:20,hasMore:false});fixture.detectChanges();expect(fixture.nativeElement.textContent).toContain('یافت نشد');fixture.componentInstance.load(0);
    http.expectOne(list).flush({},{status:503,statusText:'Unavailable'});fixture.detectChanges();expect(fixture.componentInstance.items).toEqual([]);expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
  });
  it('recovers original outcome separately from current revision, using GET only',()=>{
    http.expectOne(list).flush({items:[item],offset:0,limit:20,hasMore:false});fixture.componentInstance.recover(key);
    const r=http.expectOne(q=>q.url.endsWith('/operations/'+key));expect(r.request.method).toBe('GET');r.flush({operationId:key,draftId:id,action:'create',outcome:'completed',result:{...item,revision:'1'},currentRevision:'3',currentLifecycle:'draft'});fixture.detectChanges();expect(fixture.nativeElement.textContent).toContain('نسخه نتیجه اولیه: 1');expect(fixture.nativeElement.textContent).toContain('نسخه فعلی: 3');
  });
  it('unknown or inaccessible operation is not treated as failed commit or new creation',()=>{
    http.expectOne(list).flush({items:[],offset:0,limit:20,hasMore:false});const c=fixture.componentInstance;c.recover(key);http.expectOne(q=>q.url.endsWith('/operations/'+key)).flush({},{status:404,statusText:'Not Found'});expect(c.operation).toBeNull();expect(c.recoveryError).toContain('ثابت نمی‌کند');http.expectNone(q=>q.method==='POST');
  });
  it('list route remains development-only',()=>{http.expectOne(list).flush({items:[],offset:0,limit:20,hasMore:false});expect(developmentRoutes(true)).toEqual([]);expect(developmentRoutes(false).some(r=>r.path==='development/application-drafts')).toBeTrue();});
});

import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { DynamicFilterModule } from './dynamic-filter.module';
import { DynamicFilterComponent } from './dynamic-filter.component';
import { BehaviorSubject } from 'rxjs';

describe('Original dynamic filter contract', () => {
  it('restores explicit defaults so displayed values match the reset query', async()=>{
    await TestBed.configureTestingModule({imports:[DynamicFilterModule,NoopAnimationsModule]}).compileComponents();
    const f=TestBed.createComponent(DynamicFilterComponent),c=f.componentInstance;
    c.formOptions=[{name:'state',type:'dropdown',label:'وضعیت',column:'6',defaultValue:'active'},
      {name:'enabled',type:'inputswitch',label:'فعال',column:'6',defaultValue:false}];
    f.detectChanges();c.form.patchValue({state:'archived',enabled:true});
    const reset=spyOn(c.onFormReset,'emit');c.onClickReset();
    expect(reset).toHaveBeenCalledWith({state:'active',enabled:false});f.destroy();
  });
  it('rebinds late loading/value sources, supports cascading fields and releases subscriptions', async()=>{
    await TestBed.configureTestingModule({imports:[DynamicFilterModule,NoopAnimationsModule]}).compileComponents();
    const f=TestBed.createComponent(DynamicFilterComponent),c=f.componentInstance;
    c.formOptions=[{name:'query',type:'autocomplete',label:'جستجو',column:'6'}];f.detectChanges();
    const old=new BehaviorSubject({query:'اول'}),replacement=new BehaviorSubject({query:'دوم'}),loading=new BehaviorSubject(true);
    c.onChangeFilterValue=old;c.loading$=loading;c.ngOnChanges();expect(c.form.disabled).toBeTrue();
    c.onChangeFilterValue=replacement;c.ngOnChanges();old.next({query:'نباید اعمال شود'});expect(c.form.get('query')?.value).toBe('دوم');
    loading.next(false);expect(c.form.enabled).toBeTrue();
    c.formOptions=[...c.formOptions,{name:'region',type:'text',label:'منطقه',column:'6',disabled:true}];c.ngOnChanges();expect(c.form.get('region')?.disabled).toBeTrue();
    f.destroy();expect(old.observed).toBeFalse();expect(replacement.observed).toBeFalse();expect(loading.observed).toBeFalse();
  });
  it('preserves false filters, clears values and blocks submits while disabled', async () => {
    await TestBed.configureTestingModule({imports:[DynamicFilterModule,NoopAnimationsModule]}).compileComponents();
    const fixture=TestBed.createComponent(DynamicFilterComponent), c=fixture.componentInstance;
    c.formOptions=[{name:'active',type:'dropdown',label:'وضعیت',column:'6',selectOptions:[{label:'غیرفعال',value:false}]},{name:'search',type:'text',label:'عنوان',column:'6'}];
    fixture.detectChanges();
    const filter=spyOn(c.onFilterForm,'emit'),reset=spyOn(c.onFormReset,'emit');
    c.form.patchValue({active:false,search:'نمونه'});c.onSubmitForm();
    expect(filter).toHaveBeenCalledWith({active:false,search:'نمونه'});
    c.disabled=true;c.ngOnChanges();c.onSubmitForm();expect(filter.calls.count()).toBe(1);
    c.disabled=false;c.ngOnChanges();c.onClickReset();
    expect(reset).toHaveBeenCalledWith({active:null,search:null});
    expect(fixture.nativeElement.querySelector('label').htmlFor).toBe(c.inputPrefix+'active');
    fixture.destroy();
  });
});

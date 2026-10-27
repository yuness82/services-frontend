import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { DynamicFilterModule } from './dynamic-filter.module';
import { DynamicFilterComponent } from './dynamic-filter.component';

describe('Original dynamic filter contract', () => {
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

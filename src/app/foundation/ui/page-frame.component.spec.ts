import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { PageFrameComponent } from './page-frame.component';
import { CatalogPreviewComponent } from '../navigation/catalog-preview.component';
import { RequestStatusComponent } from './request-status.component';
import { RequestActivityService } from '../http/request-activity.service';

describe('shared page and loading conventions',()=>{
  it('renders RTL, loading/error/empty states and escapes text',async()=>{
    await TestBed.configureTestingModule({imports:[PageFrameComponent]}).compileComponents();
    const f=TestBed.createComponent(PageFrameComponent);
    f.componentInstance.title='فرم آزمایشی';f.componentInstance.empty=true;f.detectChanges();
    expect(f.nativeElement.querySelector('section').getAttribute('dir')).toBe('rtl');
    expect(f.nativeElement.textContent).toContain('اطلاعاتی برای نمایش وجود ندارد');
    f.componentInstance.loading=true;f.componentInstance.error='<script>unsafe</script>';f.detectChanges();
    expect(f.nativeElement.querySelector('[role=status]')).toBeTruthy();expect(f.nativeElement.querySelector('script')).toBeNull();
    expect(f.nativeElement.querySelector('[role=alert]').textContent).toContain('<script>');
  });
  it('renders catalog without HTTP/IAM providers or financial actions',async()=>{
    await TestBed.configureTestingModule({imports:[CatalogPreviewComponent,RouterTestingModule]}).compileComponents();
    const f=TestBed.createComponent(CatalogPreviewComponent);f.detectChanges();
    expect(f.nativeElement.textContent).toContain('هیچ داده یا عملیات واقعی');
    expect(f.nativeElement.querySelectorAll('nav').length).toBe(8);
    expect(f.nativeElement.querySelectorAll('form,button').length).toBe(0);
  });
  it('announces request activity and clears after completion',async()=>{
    await TestBed.configureTestingModule({imports:[RequestStatusComponent]}).compileComponents();
    const f=TestBed.createComponent(RequestStatusComponent);f.detectChanges();
    const done=TestBed.inject(RequestActivityService).begin();f.detectChanges();
    expect(f.nativeElement.querySelector('[role=status]')).toBeTruthy();done();f.detectChanges();
    expect(f.nativeElement.querySelector('[role=status]')).toBeNull();
  });
});

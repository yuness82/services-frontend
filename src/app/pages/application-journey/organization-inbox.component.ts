import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { BehaviorSubject, catchError, map, of, startWith, switchMap } from 'rxjs';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { JourneyClient } from './journey.client';

@Component({standalone:true,imports:[CommonModule,PageFrameComponent,ReferenceUiModule],
 template:`<loan-page-frame title="ارجاع‌های سازمانی من" description="کارهای ارجاع‌شده به پست سازمانی فعلی">
  <section dir="rtl" *ngIf="state|async as s"><p *ngIf="s.loading" role="status">در حال بررسی دسترسی به کارتابل…</p>
  <p-message *ngIf="s.message" severity="warn" [text]="s.message"></p-message>
  <p><button pButton icon="pi pi-refresh" label="بررسی مجدد کارتابل" [disabled]="s.loading" (click)="reload.next()"></button></p></section>
 </loan-page-frame>`})
export class OrganizationInboxComponent {
  readonly reload=new BehaviorSubject<void>(undefined);
  readonly state=this.reload.pipe(switchMap(()=>this.api.organizationTasks().pipe(
    map(()=>({loading:false,message:'قرارداد نمایش ارجاع‌های سازمانی در این نسخه فعال نیست.'})),
    catchError(e=>of({loading:false,message:apiErrorMessages(e).map(m=>m.message).join(' ')})),
    startWith({loading:true,message:''}))));
  constructor(private api:JourneyClient){}
}

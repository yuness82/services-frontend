import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { JourneyClient, JourneyView, CaseConfiguration } from './journey.client';

@Component({selector:'loan-case-configuration',standalone:true,imports:[CommonModule,FormsModule,ReferenceUiModule],
template:`<section class="config" aria-label="قانون و مسیر سازمانی">
  <header><div><small>پیش از ارسال</small><h3>قانون و مسیر سازمانی</h3></div>
    <button type="button" pButton class="p-button-outlined" icon="pi pi-list" label="دریافت گزینه‌های پرونده" [disabled]="loading || busy" (click)="load()"></button></header>
  <p *ngIf="application.policyReference">مرجع قانون ثبت شده · ویرایش {{application.policyReference.revision}}</p>
  <p *ngIf="loading" role="status">در حال دریافت نسخه‌های مرتبط…</p>
  <p *ngIf="error" role="alert">{{error}}</p>
  <ng-container *ngIf="configuration as c">
    <div *ngIf="c.policies.length && !application.workflowBinding" class="controls">
      <label>نسخه قانون منتشرشده<p-dropdown [options]="policies" [(ngModel)]="policyId" optionLabel="title" optionValue="id" placeholder="انتخاب نسخه" [autoDisplayFirst]="false" [disabled]="busy"></p-dropdown></label>
      <button pButton label="ثبت مرجع قانون" (click)="bindPolicy()" [disabled]="busy || !policyId"></button>
    </div>
    <p *ngIf="!c.policies.length && !application.policyReference">نسخه منتشرشده‌ای برای نوع وام این پرونده در دسترس نیست.</p>
    <div *ngIf="c.workflow && !application.workflowBinding"><strong>{{c.workflow.name}} · نسخه {{c.workflow.version}}</strong>
      <button pButton label="اتصال نسخه تأییدشده" [disabled]="busy" (click)="bindWorkflow()"></button></div>
    <p *ngIf="!c.workflow && !application.workflowBinding">مدرک تأیید یک مسیر سازمانی قابل اعمال برای این پرونده دریافت نشده است.</p>
  </ng-container>
  <ng-container *ngIf="application.workflowBinding as w">
    <h4>{{w.name}} · نسخه {{w.version}} / ویرایش {{w.revision}}</h4>
    <ol><li *ngFor="let s of w.steps">{{s.title}} <small *ngIf="s.signature">نیازمند امضای نهایی</small></li></ol>
    <p>این ترتیب در پرونده ثبت شده است. شروع و وضعیت اجرای مراحل نیازمند تأیید سرویس گردش‌کار مرکزی است.</p>
  </ng-container>
</section>`,
styles:[`.config{padding:1.1rem;border:1px solid var(--surface-border);border-radius:.9rem;background:var(--surface-card);margin:1rem 0}.config header,.controls{display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;gap:.8rem}.config h3{margin:.3rem 0}.config small{color:var(--text-color-secondary)}.controls label{display:grid;gap:.4rem}.config ol{line-height:2}.config p{line-height:1.75}`]})
export class CaseConfigurationComponent implements OnChanges,OnDestroy {
  @Input() application!:JourneyView; @Input() busy=false;
  @Output() bind=new EventEmitter<{action:string;reference:object}>();
  configuration:CaseConfiguration|null=null; policyId=''; error=''; loading=false;
  private read?:Subscription;private key='';
  constructor(private api:JourneyClient){}
  ngOnChanges(){const key=[this.application.id,this.application.revision,this.application.viewer].join('/');
    if(key!==this.key){this.key=key;this.read?.unsubscribe();this.configuration=null;this.error='';this.policyId='';this.loading=false;}}
  ngOnDestroy(){this.read?.unsubscribe();}
  get policies(){return this.configuration?.policies.map(p=>({...p,title:'نسخه '+p.version+' · ویرایش '+p.revision}))??[];}
  load(){this.read?.unsubscribe();this.loading=true;this.error='';this.configuration=null;
    this.read=this.api.configuration(this.application.id,this.application.viewer).subscribe({
      next:value=>{this.configuration=value;this.loading=false;},error:e=>{this.loading=false;this.error=apiErrorMessages(e).map(m=>m.message).join(' ');}
    });}
  bindPolicy(){const p=this.policies.find(v=>v.id===this.policyId);if(p)this.bind.emit({action:'bind-policy',reference:{id:p.id,revision:p.revision}});}
  bindWorkflow(){const w=this.configuration?.workflow;if(w)this.bind.emit({action:'bind-workflow',reference:{id:w.id,version:w.version,revision:w.revision}});}
}

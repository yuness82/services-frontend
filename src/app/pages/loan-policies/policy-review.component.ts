import { CommonModule } from '@angular/common';
import { Component,OnInit,OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule,HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute,RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { JalaliDateInputComponent } from '../../foundation/ui/jalali-date-input.component';
import { PersianTimestampPipe, jalaliDateOnly } from '../../foundation/ui/persian-presentation';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { PolicyClient,PolicyVersion } from './policy.client';
import { PolicyReviewClient,ReviewCommand,ReviewHistory,ReviewKind,ReviewResult } from './policy-review.client';
@Component({standalone:true,imports:[ReferenceUiModule,CommonModule,FormsModule,HttpClientModule,RouterModule,ButtonModule,InputTextModule,PageFrameComponent,JalaliDateInputComponent,PersianTimestampPipe],styles:[`
.review-grid { display: flex; flex-direction: column; gap: 1rem; margin-top: 1rem; }
.review-card { padding: 1rem 1.2rem; border: 1px solid var(--loan-line, #e2e8f0); border-radius: 0.75rem; background: var(--loan-surface, #fff); }
.review-card h2 { margin: 0 0 0.75rem; font-size: 1.05rem; }
.review-row { display: flex; align-items: flex-end; gap: 0.75rem; flex-wrap: wrap; }
.review-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 0.85rem; }
.review-fields label { display: flex; flex-direction: column; gap: 0.35rem; font-weight: 500; }
.review-actions { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 0.75rem; }
.review-table { width: 100%; border-collapse: collapse; margin-top: 0.75rem; }
.review-table th, .review-table td { padding: 0.55rem 0.75rem; border-bottom: 1px solid #e2e8f0; text-align: start; }
.review-table th { background: #f8fafc; font-weight: 600; }
.review-badge { display: inline-block; padding: 0.2rem 0.55rem; border-radius: 999px; font-size: 0.8rem; font-weight: 600; }
.sev-ERROR { background: #fef2f2; color: #dc2626; }
.sev-APPROVAL_REQUIRED { background: #eff6ff; color: #2563eb; }
.sev-WARNING { background: #fffbeb; color: #d97706; }
.sev-EXTERNAL_DEPENDENCY { background: #f1f5f9; color: #475569; }
.review-history-list { display: flex; flex-wrap: wrap; gap: 0.5rem; list-style: none; padding: 0; margin: 0.5rem 0; }
`],template:`
<loan-page-frame title="بررسی فنی و شبیه‌سازی پیش‌نویس قانون" description="شواهد فنی برای آمادگی بررسی؛ این صفحه تأیید سازمانی یا مجوز مالی صادر نمی‌کند." [loading]="loading" [error]="error">
<div dir="rtl" class="review-grid">
<div class="review-card">
<div class="review-row" style="justify-content: space-between;">
<a pButton class="p-button-outlined p-button-sm" icon="pi pi-arrow-right" label="بازگشت به قوانین وام" routerLink="/loan/configuration/loan-policies"></a>
<button *ngIf="policy" pButton type="button" class="p-button-sm p-button-outlined" icon="pi pi-refresh" label="بارگذاری مجدد نسخه" (click)="reload()" [disabled]="busy"></button>
</div>
<p class="workspace-alert" role="note" style="margin-top: 0.75rem;">انتشار، فعال‌سازی و اجرای مالی در این صفحه مسدود است. شبیه‌سازی صرفاً آزمایشی است.</p>
<div *ngIf="policy" class="review-row" style="margin-top: 0.65rem; gap: 1.5rem;">
<span><strong>نسخه:</strong> {{policy.version}} (بازنگری {{policy.revision}})</span>
<span><strong>وضعیت:</strong> {{policy.lifecycle==='draft'?'پیش‌نویس':'تاریخی'}}</span>
<span><strong>تاریخ اعتبار:</strong> <bdi>{{jalaliDate(policy.effectiveFrom)}}</bdi></span>
</div>
</div>

<form #form="ngForm" (ngSubmit)="run('validate',form.valid===true)" class="review-grid">
<fieldset [disabled]="busy||!policy" style="border:none;padding:0;margin:0;display:flex;flex-direction:column;gap:1rem;">

<div class="review-card">
<h2>۱. اعتبارسنجی و آمادگی فنی</h2>
<div class="review-row">
<loan-jalali-date-input inputId="review-date" label="تاریخ ارزیابی" [value]="evaluationDate" (valueChange)="evaluationDate=$event" [disabled]="busy||!policy"></loan-jalali-date-input>
<button pButton type="submit" icon="pi pi-check-circle" label="اعتبارسنجی قانون"></button>
<button pButton type="button" class="p-button-outlined" icon="pi pi-shield" label="آمادگی بررسی" (click)="run('readiness',form.valid===true)"></button>
</div>
</div>

<div class="review-card">
<h2>۲. مقایسه با نسخه دیگر و پیش‌نمایش اثر</h2>
<div class="review-row">
<div style="flex:1 1 18rem;">
<label for="review-previous" style="display:block;margin-bottom:0.35rem;font-weight:500;">نسخه مبنای مقایسه</label>
<p-dropdown inputId="review-previous" name="previous" [(ngModel)]="comparisonId" [options]="comparisonChoices" optionLabel="label" optionValue="value" [autoDisplayFirst]="false" [filter]="true" [disabled]="busy||!policy" [style]="{width:'100%'}"></p-dropdown>
</div>
<button pButton type="button" class="p-button-outlined p-button-sm" label="مقایسه نسخه‌ها" (click)="run('compare',form.valid===true)"></button>
<button pButton type="button" class="p-button-outlined p-button-sm" label="پیش‌نمایش اثر" (click)="run('impact',form.valid===true)"></button>
</div>
<div class="review-actions" *ngIf="versionOffset || versionsMore">
<button pButton type="button" class="p-button-sm p-button-text" (click)="loadVersions(versionOffset-20)" [disabled]="!versionOffset">نسخه‌های قبلی</button>
<button pButton type="button" class="p-button-sm p-button-text" (click)="loadVersions(versionOffset+20)" [disabled]="!versionsMore">نسخه‌های بعدی</button>
</div>
</div>

<div class="review-card">
<h2>۳. شبیه‌سازی آزمایشی (تست فنی)</h2>
<div class="review-fields">
<label for="review-applicant">پارامترهای متقاضی مصنوعی (JSON)
<textarea pInputTextarea rows="4" id="review-applicant" name="applicant" [(ngModel)]="applicantJson" dir="ltr" placeholder='{"requestedAmount":"2000000000","requestedMonths":"60"}'></textarea>
</label>
<label for="review-hr">پارامترهای HR مصنوعی (اختیاری - JSON)
<textarea pInputTextarea rows="4" id="review-hr" name="hr" [(ngModel)]="hrJson" dir="ltr" placeholder='{"fixedSalary":"500000000"}'></textarea>
</label>
</div>
<div class="review-actions">
<button pButton type="button" icon="pi pi-play" label="اجرای شبیه‌سازی آزمایشی" (click)="run('simulate',form.valid===true)"></button>
<button pButton type="button" class="p-button-outlined p-button-sm" label="پرکردن نمونه تستی" (click)="fillSimulationSample()"></button>
</div>
</div>

<div class="review-card">
<h2>۴. تولید بسته شواهد آمادگی</h2>
<label for="review-rationale" style="display:block;margin-bottom:0.35rem;font-weight:500;">توضیح و دلیل تغییر</label>
<textarea pInputTextarea rows="2" id="review-rationale" name="rationale" [(ngModel)]="rationale" maxlength="2000" style="width:100%;" placeholder="دلیل تغییر یا توضیح برای کارتابل بررسی..."></textarea>
<div *ngIf="simulationHistory.length" class="review-actions" style="flex-direction:column;align-items:flex-start;">
<span class="workspace-hint">انتخاب شبیه‌سازی‌های این نسخه:</span>
<label *ngFor="let h of simulationHistory" style="display:inline-flex;align-items:center;gap:0.4rem;">
<p-checkbox [ngModel]="simulationIds.includes(h.id)" (onChange)="toggleSimulation(h.id)" [disabled]="(busy||!policy) || (h.revision!==policy?.revision)" [binary]="true" [ngModelOptions]="{standalone:true}"></p-checkbox>
<span>{{h.createdAt | persianTimestamp}} (بازنگری {{h.revision}})</span>
</label>
</div>
<div class="review-actions">
<button pButton type="button" class="p-button-outlined" icon="pi pi-file" label="تولید بسته شواهد" (click)="run('evidence',form.valid===true)"></button>
</div>
</div>

</fieldset></form>

<p *ngIf="success" role="status" class="workspace-hint">{{success}}</p>
<div *ngIf="pending" class="review-card" role="alert">
<p>نتیجه عملیات نامعلوم؛ شناسه {{pending.key}}</p>
<div class="review-actions">
<button pButton type="button" (click)="sendPending()" [disabled]="loading" label="تلاش مجدد"></button>
<button pButton type="button" class="p-button-outlined" (click)="recover(pending.key)" [disabled]="loading" label="بازیابی نتیجه"></button>
</div>
</div>

<div *ngIf="result" class="review-card">
<div class="review-row" style="justify-content:space-between;align-items:center;">
<h2 style="margin:0;">نتیجه بررسی فنی</h2>
<button pButton type="button" class="p-button-sm p-button-outlined" icon="pi pi-download" label="دانلود JSON شواهد" (click)="downloadEvidence()"></button>
</div>
<p style="margin:0.5rem 0;"><strong>وضعیت ساختاری:</strong> {{result.structuralStatus||result.validation?.structuralStatus||'ثبت‌شده'}} · <strong>نوع:</strong> {{kindLabel(result.kind)}} · <strong>زمان:</strong> {{result.createdAt | persianTimestamp}}</p>
<p *ngIf="result.policyReference.id!==policy?.id||result.policyReference.revision!==policy?.revision" role="alert" style="color:#b45309;">این شاهد به بازنگری قبلی تعلق دارد؛ برای نسخه فعلی دوباره بررسی کنید.</p>
<table *ngIf="findings.length" class="review-table">
<thead><tr><th>دسته</th><th>پارامتر</th><th>مرجع</th><th>شرح</th></tr></thead>
<tbody><tr *ngFor="let f of findings"><td><span class="review-badge" [ngClass]="'sev-' + f.severity">{{severityLabel(f.severity)}}</span></td><td>{{f.parameter}}</td><td>{{f.requirement}}:{{f.sourceLine}}</td><td>{{f.message}}</td></tr></tbody>
</table>
<details style="margin-top:0.75rem;"><summary>جزئیات کامل JSON نتیجه</summary><pre dir="ltr" style="max-height:20rem;overflow:auto;background:#f8fafc;padding:0.75rem;border-radius:0.5rem;">{{result|json}}</pre></details>
</div>

<div class="review-card">
<h2>تاریخچه بررسی‌های ثبت‌شده</h2>
<p *ngIf="historyLoaded&&!history.length" class="workspace-hint">هنوز بررسی‌ای برای این نسخه ثبت نشده است.</p>
<ul class="review-history-list">
<li *ngFor="let h of history">
<button pButton type="button" class="p-button-sm p-button-outlined" (click)="openRecord(h)" [disabled]="busy" [label]="kindLabel(h.kind) + ' · ' + (h.createdAt | persianTimestamp)"></button>
</li>
</ul>
<div class="review-actions" *ngIf="historyOffset || historyMore">
<button pButton type="button" class="p-button-sm p-button-text" (click)="loadHistory(historyOffset-20)" [disabled]="busy||!historyOffset" label="قبلی"></button>
<button pButton type="button" class="p-button-sm p-button-text" (click)="loadHistory(historyOffset+20)" [disabled]="busy||!historyMore" label="بعدی"></button>
</div>
</div>
</div></loan-page-frame>`})
export class PolicyReviewComponent implements OnInit,OnDestroy{
 jalaliDate=jalaliDateOnly;
 get simulationHistory(){return this.history.filter(h=>h.kind==='simulate');}
 fillSimulationSample(){this.applicantJson='{\n  "requestedAmount": "2000000000",\n  "requestedMonths": "60"\n}';this.hrJson='{\n  "fixedSalary": "500000000"\n}';}
 kindLabel(k:string){return ({validate:'اعتبارسنجی',simulate:'شبیه‌سازی',compare:'مقایسه',impact:'اثرسنجی',readiness:'آمادگی',evidence:'بسته شواهد'} as Record<string,string>)[k]??k;}
 severityLabel(s:string){return ({ERROR:'خطا',WARNING:'هشدار',APPROVAL_REQUIRED:'تأیید بانکی',EXTERNAL_DEPENDENCY:'اتصال بیرونی'} as Record<string,string>)[s]??s;}
 get comparisonChoices(){return [{value:'',label:'انتخاب صریح'},...this.versions.map(v=>({value:v.id,label:`نسخه ${v.version} · ${jalaliDateOnly(v.effectiveFrom)}`}))];}
 policy:PolicyVersion|null=null;versions:PolicyVersion[]=[];catalog:any[]=[];history:ReviewHistory[]=[];result:ReviewResult|null=null;pending:ReviewCommand|null=null;
 evaluationDate='';comparisonId='';applicantJson='{\n  "requestedAmount": "2000000000",\n  "requestedMonths": "60"\n}';hrJson='{\n  "fixedSalary": "500000000"\n}';rationale='';simulationIds:string[]=[];recoveryKey='';error='';success='';loading=false;historyLoaded=false;historyOffset=0;historyMore=false;versionOffset=0;versionsMore=false;
 private subscriptions=new Subscription();private id='';get busy(){return this.loading||!!this.pending;}get findings(){return this.result?.findings??this.result?.validation?.findings??[];}
 constructor(private route:ActivatedRoute,private policies:PolicyClient,private reviews:PolicyReviewClient){}
 ngOnInit(){this.id=this.route.snapshot.paramMap.get('id')??'';if(!this.id){this.error='شناسه نسخه لازم است.';return;}this.subscriptions.add(this.reviews.catalog().subscribe({next:r=>this.catalog=r.fields,error:e=>this.error=this.explain(e)}));this.reload();this.loadHistory(0);}
 ngOnDestroy(){this.subscriptions.unsubscribe();}
 private explain(e:HttpErrorResponse){return apiErrorMessages(e).map(x=>x.message).join(' ');}
 reload(){if(this.pending)return;this.loading=true;this.subscriptions.add(this.policies.read(this.id).subscribe({next:r=>{this.policy=r;if(!this.evaluationDate)this.evaluationDate=r.effectiveFrom||new Date().toISOString().slice(0,10);this.loading=false;this.simulationIds=[];this.loadVersions(0);},error:e=>{this.error=this.explain(e);this.loading=false;}}));}
 loadVersions(offset:number){if(!this.policy||this.pending)return;this.versionOffset=Math.max(0,offset);this.subscriptions.add(this.policies.list(this.policy.loanTypeId,this.versionOffset).subscribe({next:r=>{this.versions=r.items;this.versionsMore=r.hasMore;},error:e=>this.error=this.explain(e)}));}
 loadHistory(offset:number){this.historyOffset=Math.max(0,offset);this.subscriptions.add(this.reviews.history(this.id,this.historyOffset).subscribe({next:r=>{this.history=r.items;this.historyMore=r.hasMore;this.historyLoaded=true;},error:e=>this.error=this.explain(e)}));}
 toggleSimulation(id:string){this.simulationIds=this.simulationIds.includes(id)?this.simulationIds.filter(v=>v!==id):[...this.simulationIds,id];}
 run(kind:ReviewKind,valid:boolean){if(this.busy)return;if(!valid||!this.policy||!this.evaluationDate){this.error='نسخه و تاریخ ارزیابی صریح لازم است.';return;}try{
  const body:Record<string,unknown>={expectedRevision:this.policy.revision,evaluationDate:this.evaluationDate};
  if(['compare','impact','evidence'].includes(kind)){const previous=this.versions.find(v=>v.id===this.comparisonId);if(kind!=='evidence'&&!previous)throw new Error('نسخه مقایسه را انتخاب کنید.');body.comparison=previous?{versionId:previous.id,expectedRevision:previous.revision}:null;}
  if(kind==='simulate'){body.simulation={applicant:{kind:'synthetic',attributes:JSON.parse(this.applicantJson)},hr:this.hrJson.trim()?{kind:'synthetic',attributes:JSON.parse(this.hrJson)}:null};}
  if(kind==='evidence'){if(!this.rationale.trim())throw new Error('دلیل تغییر را وارد کنید.');body.rationale=this.rationale;body.simulationIds=[...this.simulationIds];}
  this.pending={id:this.id,kind,key:crypto.randomUUID(),body:JSON.parse(JSON.stringify(body))};this.sendPending();
 }catch(e){this.error=e instanceof SyntaxError?'ورودی مصنوعی باید JSON معتبر باشد.':(e as Error).message;}}
 sendPending(){if(!this.pending||this.loading)return;this.loading=true;this.error='';this.subscriptions.add(this.reviews.execute(this.pending).subscribe({next:r=>this.completed(r),error:e=>{this.loading=false;this.error=this.explain(e);if(e.status>=400&&e.status<500){this.pending=null;if(e.status===409)this.error+=' نسخه تغییر کرده است؛بارگذاری نسخه فعلی و بررسی مجدد لازم است.';}}}));}
 recover(key:string){if(this.loading)return;this.loading=true;this.subscriptions.add(this.reviews.recover(key).subscribe({next:r=>this.completed(r),error:e=>{this.error=this.explain(e);this.loading=false;}}));}
 private completed(r:ReviewResult){this.result=r;this.pending=null;this.loading=false;this.success='شاهد فنی ذخیره شد؛این نتیجه تأیید سازمانی یا مجوز مالی نیست.';this.loadHistory(0);}
 openRecord(h:ReviewHistory){if(this.busy)return;this.loading=true;this.subscriptions.add(this.reviews.record(h.id).subscribe({next:r=>{this.result=r;this.loading=false;},error:e=>{this.error=this.explain(e);this.loading=false;}}));}
 downloadEvidence(){if(!this.result)return;const url=URL.createObjectURL(new Blob([JSON.stringify(this.result,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='unapproved-policy-evidence-'+this.result.reviewId+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),0);}
}

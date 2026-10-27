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
import { apiErrorMessages } from '../../foundation/http/api-error';
import { PolicyClient,PolicyVersion } from './policy.client';
import { PolicyReviewClient,ReviewCommand,ReviewHistory,ReviewKind,ReviewResult } from './policy-review.client';
@Component({standalone:true,imports:[ReferenceUiModule,CommonModule,FormsModule,HttpClientModule,RouterModule,ButtonModule,InputTextModule,PageFrameComponent],template:`
<loan-page-frame title="بررسی و شبیه‌سازی پیش‌نویس قانون" description="شواهد فنی برای آمادگی بررسی؛این صفحه تأیید سازمانی یا مجوز مالی صادر نمی‌کند." [loading]="loading" [error]="error">
<div dir="rtl"><nav><a routerLink="/loan/configuration/loan-policies">نسخه‌های قوانین</a></nav>
<p role="alert">انتشار،فعال‌سازی و اجرای مالی مسدود است. شبیه‌سازی،پیشنهاد مالی مصوب یا مجوز پرداخت نیست.</p>
<section *ngIf="policy"><h2>نسخه مشخص</h2><p>نوع وام {{policy.loanTypeId}}؛نسخه {{policy.version}}؛بازنگری {{policy.revision}}؛{{policy.lifecycle==='draft'?'پیش‌نویس تأییدنشده':'نسخه تاریخی محفوظ'}}</p><p>{{policy.effectiveFrom}} — {{policy.effectiveTo}}</p><button pButton type="button" (click)="reload()" [disabled]="busy">بارگذاری نسخه فعلی</button></section>
<form #form="ngForm" (ngSubmit)="run('validate',form.valid===true)"><fieldset [disabled]="busy||!policy"><legend>ورودی صریح بررسی</legend>
<label for="review-date">تاریخ ارزیابی (YYYY-MM-DD)</label><input pInputText id="review-date" name="date" [(ngModel)]="evaluationDate" required pattern="[0-9]{4}-[0-9]{2}-[0-9]{2}" aria-describedby="date-help"><p id="date-help">تاریخ انتقال date-only است؛تقویم و مرز کاربرد قانون Q02/Q05 هنوز نیازمند تأییدند.</p>
<button pButton type="submit">اعتبارسنجی قانون</button><button pButton type="button" (click)="run('readiness',form.valid===true)">آمادگی بررسی</button>
<h2>مقایسه و اثر احتمالی</h2><label for="review-previous">نسخه مقایسه</label><p-dropdown inputId="review-previous" name="previous" [(ngModel)]="comparisonId" [options]="comparisonChoices" optionLabel="label" optionValue="value" [autoDisplayFirst]="false" [filter]="true" [disabled]="busy||!policy" [style]="{width:'100%'}"></p-dropdown>
<button pButton type="button" (click)="loadVersions(versionOffset-20)" [disabled]="!versionOffset">نسخه‌های قبلی صفحه</button><button pButton type="button" (click)="loadVersions(versionOffset+20)" [disabled]="!versionsMore">نسخه‌های بعدی صفحه</button>
<button pButton type="button" (click)="run('compare',form.valid===true)">مقایسه نسخه‌ها</button><button pButton type="button" (click)="run('impact',form.valid===true)">پیش‌نمایش اثر بر درخواست‌ها</button>
<h2>شبیه‌سازی صرفاً آزمایشی</h2><p>فقط مشخصات مصنوعی وارد کنید؛داده HR ساختگی،اطلاعات معتبر پرسنلی نیست.</p>
<label for="review-applicant">پارامترهای متقاضی مصنوعی (JSON)</label><textarea pInputTextarea id="review-applicant" name="applicant" [(ngModel)]="applicantJson" dir="ltr" aria-describedby="applicant-help"></textarea><p id="applicant-help">شیء JSON با مقدار رشته یا boolean؛اعداد مالی به صورت رشته دقیق. هیچ مشخصه‌ای به‌صورت پیش‌فرض ساخته نمی‌شود.</p>
<label for="review-hr">پارامترهای HR مصنوعی (JSON؛خالی یعنی داده موجود نیست)</label><textarea pInputTextarea id="review-hr" name="hr" [(ngModel)]="hrJson" dir="ltr"></textarea><button pButton type="button" (click)="run('simulate',form.valid===true)">اجرای پیش‌نمایش ایمن</button>
<h2>بسته شواهد آمادگی</h2><label for="review-rationale">دلیل تغییر</label><textarea pInputTextarea id="review-rationale" name="rationale" [(ngModel)]="rationale" maxlength="2000"></textarea>
<p>فقط شبیه‌سازی‌های snapshot فعلی انتخاب شوند؛نتایج قدیمی حفظ می‌شوند.</p><label *ngFor="let h of history"><ng-container *ngIf="h.kind==='simulate'"><p-checkbox  [ngModel]="simulationIds.includes(h.id)" (onChange)="toggleSimulation(h.id)" [disabled]="(busy||!policy) || (h.revision!==policy?.revision)" [binary]="true" [ngModelOptions]="{standalone:true}"></p-checkbox>{{h.createdAt}}؛بازنگری {{h.revision}}</ng-container></label>
<button pButton type="button" (click)="run('evidence',form.valid===true)">تولید بسته شواهد بدون تأیید</button></fieldset></form>
<p *ngIf="success" role="status">{{success}}</p>
<section *ngIf="pending"><p role="alert">نتیجه عملیات نامعلوم؛شناسه {{pending.key}}. عملیات تازه آغاز نکنید.</p><button pButton type="button" (click)="sendPending()" [disabled]="loading">retry همان ورودی</button><button pButton type="button" (click)="recover(pending.key)" [disabled]="loading">بازیابی نتیجه</button></section>
<form (ngSubmit)="recover(recoveryKey)"><label for="review-recovery">بازیابی بین نشست‌ها با شناسه عملیات</label><input pInputText id="review-recovery" name="recovery" [(ngModel)]="recoveryKey" [disabled]="busy"><button pButton type="submit" [disabled]="busy||!recoveryKey">بازیابی شاهد</button></form>
<section *ngIf="result"><h2>نتیجه محفوظ</h2><p>نسخه {{result.policyReference.id}} / {{result.policyReference.revision}}؛{{result.createdAt}}</p><p>اثر انگشت snapshot: <span dir="ltr">{{result.policyFingerprint}}</span></p><p>اثر انگشت نتیجه: <span dir="ltr">{{result.resultFingerprint}}</span></p>
<p *ngIf="result.policyReference.id!==policy?.id||result.policyReference.revision!==policy?.revision" role="alert">این شاهد به بازنگری قبلی تعلق دارد؛برای نسخه فعلی دوباره بررسی کنید.</p>
<p>وضعیت ساختاری: {{result.structuralStatus||result.validation?.structuralStatus}}؛فعال‌سازی مالی: مسدود</p>
<table *ngIf="findings.length"><caption>خطاها،هشدارها و وابستگی‌ها</caption><thead><tr><th>دسته</th><th>پارامتر</th><th>مرجع رسمی</th><th>شرح</th></tr></thead><tbody><tr *ngFor="let f of findings"><td>{{f.severity}}</td><td>{{f.parameter}}</td><td>{{f.requirement}}:{{f.sourceLine}}</td><td>{{f.message}}</td></tr></tbody></table>
<h3>جزئیات شبیه‌سازی،مقایسه،اثر و آمادگی</h3><pre dir="ltr">{{result|json}}</pre><button pButton type="button" (click)="downloadEvidence()">دریافت JSON شواهد تأییدنشده</button></section>
<section><h2>تاریخچه بررسی‌های شما</h2><p *ngIf="historyLoaded&&!history.length">شاهدی یافت نشد.</p><ul><li *ngFor="let h of history"><button pButton type="button" (click)="openRecord(h)" [disabled]="busy">{{h.kind}}؛{{h.createdAt}}؛بازنگری {{h.revision}}</button></li></ul><button pButton type="button" (click)="loadHistory(historyOffset-20)" [disabled]="busy||!historyOffset">قبلی</button><button pButton type="button" (click)="loadHistory(historyOffset+20)" [disabled]="busy||!historyMore">بعدی</button></section>
<details><summary>کاتالوگ پارامترها و وابستگی‌ها ({{catalog.length}})</summary><article *ngFor="let f of catalog"><h3>{{f.label}}</h3><p>{{f.businessMeaning}}</p><p>{{f.key}}؛{{f.requirement}}:{{f.line}}؛{{f.shape}}؛{{f.unit}}؛{{f.requirementStatus}}</p><p>{{f.dependencies.join('؛')}}؛{{f.constraints.join('؛')}}؛{{f.approvalReason}}</p></article></details>
</div></loan-page-frame>`})
export class PolicyReviewComponent implements OnInit,OnDestroy{
 get comparisonChoices(){return [{value:'',label:'انتخاب صریح'},...this.versions.map(v=>({value:v.id,label:`نسخه ${v.version}؛بازنگری ${v.revision}؛${v.effectiveFrom}`}))];}
 policy:PolicyVersion|null=null;versions:PolicyVersion[]=[];catalog:any[]=[];history:ReviewHistory[]=[];result:ReviewResult|null=null;pending:ReviewCommand|null=null;
 evaluationDate='';comparisonId='';applicantJson='';hrJson='';rationale='';simulationIds:string[]=[];recoveryKey='';error='';success='';loading=false;historyLoaded=false;historyOffset=0;historyMore=false;versionOffset=0;versionsMore=false;
 private subscriptions=new Subscription();private id='';get busy(){return this.loading||!!this.pending;}get findings(){return this.result?.findings??this.result?.validation?.findings??[];}
 constructor(private route:ActivatedRoute,private policies:PolicyClient,private reviews:PolicyReviewClient){}
 ngOnInit(){this.id=this.route.snapshot.paramMap.get('id')??'';if(!this.id){this.error='شناسه نسخه لازم است.';return;}this.subscriptions.add(this.reviews.catalog().subscribe({next:r=>this.catalog=r.fields,error:e=>this.error=this.explain(e)}));this.reload();this.loadHistory(0);}
 ngOnDestroy(){this.subscriptions.unsubscribe();}
 private explain(e:HttpErrorResponse){return apiErrorMessages(e).map(x=>x.message).join(' ');}
 reload(){if(this.pending)return;this.loading=true;this.subscriptions.add(this.policies.read(this.id).subscribe({next:r=>{this.policy=r;this.loading=false;this.simulationIds=[];this.loadVersions(0);},error:e=>{this.error=this.explain(e);this.loading=false;}}));}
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

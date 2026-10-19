import { CommonModule } from '@angular/common';
import { Component,OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { FormulaClient,FormulaCommand,FormulaDefinition,FormulaVariable,FormulaVersion } from './formula.client';
import { ExpressionEditorComponent,literal } from './expression-editor.component';
@Component({standalone:true,imports:[CommonModule,FormsModule,HttpClientModule,RouterModule,PageFrameComponent,ExpressionEditorComponent],template:`
<loan-page-frame title="تعریف نسخه‌دار فرمول" description="پیش‌نویس و آزمایش؛ اجرای مالی مسدود است." [loading]="loading" [error]="error"><div dir="rtl">
<a routerLink="/loan/configuration/loan-policies">قوانین وام</a> <a routerLink="/loan/configuration/review-cases">کارتابل بازبینی</a><p role="status">TEST / SIMULATION — نتیجه آزمایش، پیشنهاد وام یا مجوز پرداخت نیست. تأیید بانکی، نمونه‌های مرجع، واحد و دقت، Q02/Q05/Q06/Q07 و IAM واقعی لازم‌اند.</p>
<button (click)="load()" [disabled]="busy">بازخوانی</button><button (click)="newDraft()" [disabled]="busy">فرمول جدید</button>
<section *ngIf="!loading&&!items.length&&!error" aria-labelledby="formula-start-heading">
<h2 id="formula-start-heading">هنوز فرمولی در این فهرست نیست</h2>
<p>برای شروع، «فرمول جدید» را انتخاب کنید و این مراحل را دنبال کنید:</p>
<ol>
<li>هدف فرمول را انتخاب کنید؛ مثلاً مبلغ کل وام یا مدت بازپرداخت.</li>
<li>واحد نتیجه و عبارت را با گزینه‌های فرم مشخص کنید؛ واحد پول یا نرخ را حدس نزنید.</li>
<li>پیش‌نویس را ذخیره کنید؛ سپس همان نسخه ذخیره‌شده را اعتبارسنجی و با ورودی‌های مصنوعی آزمایش کنید.</li>
</ol>
<p>ذخیره و آزمایش به معنی تصویب بانکی نیست و اجرای مالی را فعال نمی‌کند.</p>
</section>
<ul><li *ngFor="let v of items"><button (click)="open(v)" [disabled]="busy">{{categoryLabel(v.definition.purpose)}} — نسخه {{v.version}} / بازبینی {{v.revision}}</button><span>پیش‌نویس تأییدنشده</span></li></ul>
<section aria-label="ویرایش فرمول"><label>هدف فرمول <select [(ngModel)]="definition.purpose" [disabled]="!!selected||busy"><option *ngFor="let p of purposes" [value]="p">{{categoryLabel(p)}}</option></select></label><label>واحد نتیجه <input [(ngModel)]="definition.result.unit" [disabled]="busy"></label>
<loan-expression-editor [node]="definition.expression" [variables]="variables" [versions]="items"/>
<button (click)="save()" [disabled]="busy||!!pending">ذخیره پیش‌نویس</button><button *ngIf="selected" (click)="run('copy')" [disabled]="busy||!!pending">کپی نسخه</button>
<ng-container *ngIf="selected"><button (click)="run('validate')" [disabled]="busy||!!pending">اعتبارسنجی نسخه ذخیره‌شده</button><button (click)="run('readiness')" [disabled]="busy||!!pending">آمادگی بررسی</button><button (click)="history()" [disabled]="busy">تاریخچه</button>
<label>نسخه مقایسه <select [(ngModel)]="comparisonId"><option value="">انتخاب کنید</option><option *ngFor="let v of items" [value]="v.id">{{v.definition.purpose}} / {{v.version}} / {{v.revision}}</option></select></label><button (click)="run('compare')" [disabled]="busy||!!pending||!comparisonId">مقایسه</button>
<fieldset><legend>ورودی‌های مصنوعی آزمایش</legend><div *ngFor="let v of variables"><label>{{v.label}} ({{v.unit}} / {{v.availability}})<input [(ngModel)]="inputs[v.id]" placeholder="خالی = فراهم نشده"></label></div></fieldset><button (click)="run('preview')" [disabled]="busy||!!pending">آزمایش نسخه ذخیره‌شده</button></ng-container></section>
<p *ngIf="pending" role="alert">نتیجه نامشخص است؛ عملیات جدید نفرستید. شناسه: {{pending.key}} <button (click)="retry()" [disabled]="busy">تکرار همان درخواست</button></p>
<label>شناسه عملیات برای بازیابی <input [(ngModel)]="recoveryKey"></label><button (click)="recover()" [disabled]="busy||!recoveryKey">بازیابی</button>
<button *ngIf="selected" (click)="run('impact')" [disabled]="busy||!!pending">اثر بر نسخه‌های قوانین</button><p role="status">{{message}}</p>
<section *ngIf="result?.preview" aria-label="نتیجه آزمایش"><h2>نتیجه آزمایشی</h2><p *ngIf="result.preview.result">{{result.preview.result.value}} — واحد {{result.preview.result.unit}}</p><p *ngIf="result.preview.status==='BLOCKED'" role="alert">محاسبه مسدود: {{diagnostic(result.preview.code)}}</p><p>اثر انگشت: {{result.preview.fingerprint}}</p></section>
<section *ngIf="result?.readiness"><h2>آمادگی بررسی</h2><p>ساختار معتبر؛ قابل آزمایش فنی. نمونه بانکی مرجع و تأیید بانکی موجود نیست. آمادگی تأیید سازمانی و فعال‌سازی مالی: مسدود.</p><ul><li *ngFor="let variable of result.externalDependencies">قرارداد خارجی موجود نیست: {{variable}}</li></ul></section>
<section *ngIf="result?.comparison"><h2>مقایسه نسخه‌ها</h2><p *ngIf="!result.comparison.changed">تعریف‌ها برابرند.</p><ul><li *ngFor="let change of result.comparison.changes">{{change.parameter}} تغییر کرده است؛ نیازمند بررسی تأیید.</li></ul></section>
<section *ngIf="result?.impact"><h2>ارجاع‌های تاریخی قوانین</h2><ul><li *ngFor="let p of result.impact.affectedPolicySnapshots">نسخه قانون {{p.policyVersionId}} / بازبینی {{p.policyRevision}}</li></ul><p>اثر بر درخواست‌ها و اسناد مالی تأیید نشده؛ بازمحاسبه انجام نمی‌شود.</p></section>
<details *ngIf="output"><summary>شواهد کامل نسخه، ورودی‌ها و تاریخچه</summary><pre dir="ltr">{{output|json}}</pre></details></div></loan-page-frame>`})
export class FormulaComponent implements OnInit{
 loading=false;busy=false;error='';message='';items:FormulaVersion[]=[];variables:FormulaVariable[]=[];purposes:string[]=[];selected:FormulaVersion|null=null;comparisonId='';inputs:Record<string,string>={};output:unknown=null;pending:FormulaCommand|null=null;recoveryKey='';
 definition:FormulaDefinition={language:'loan-ast-v1',purpose:'total-loan',result:{type:'decimal',unit:'scalar'},expression:literal()};
 constructor(private client:FormulaClient){}ngOnInit(){this.load();}
 get result():any{return this.output;}
 diagnostic(code:string){const messages:Record<string,string>={ROUNDING_APPROVAL_REQUIRED:'تقسیم به گردکردن مصوب نیاز دارد.',DIVISION_BY_ZERO:'تقسیم بر صفر مجاز نیست.',INVALID_AST:'متغیر یا ورودی لازم فراهم نشده است.',INPUT_TYPE_UNIT_MISMATCH:'نوع یا واحد ورودی با متغیر سازگار نیست.',UNEXPECTED_VARIABLE_INPUT:'ورودی اضافی در عبارت استفاده نشده است.'};return messages[code]??code;}
 categories:{id:string;label:string}[]=[];categoryLabel(id:string){return this.categories.find(c=>c.id===id)?.label??id;}
 load(){this.loading=true;this.error='';this.client.catalog().subscribe({next:r=>{this.variables=r.variables;this.purposes=r.purposes;this.categories=r.categories??[];},error:()=>{this.error='مجوز یا قرارداد سرویس قابل تأیید نیست.';}});this.client.list().subscribe({next:r=>{this.items=r.items;this.loading=false;},error:()=>{this.items=[];this.loading=false;this.error='دریافت فرمول‌ها ناموفق بود؛ داده جایگزین نمایش داده نمی‌شود.';}});}
 newDraft(){this.selected=null;this.definition={language:'loan-ast-v1',purpose:'total-loan',result:{type:'decimal',unit:'scalar'},expression:literal()};this.output=null;}
 open(v:FormulaVersion){this.busy=true;this.client.read(v.id).subscribe({next:r=>{this.selected=r;this.definition=JSON.parse(JSON.stringify(r.definition));this.busy=false;},error:()=>{this.busy=false;this.error='نسخه قابل دریافت نیست.';}});}
 save(){this.command(this.selected?'edit':'create',{definition:JSON.parse(JSON.stringify(this.definition)),...(this.selected?{expectedRevision:this.selected.revision}:{})});}
 run(action:string){if(!this.selected)return;const body:Record<string,unknown>={expectedRevision:this.selected.revision};if(action==='preview'){const values:Record<string,unknown>={};for(const v of this.variables)if(this.inputs[v.id]!==undefined&&this.inputs[v.id]!=='')values[v.id]={type:v.type,unit:v.unit,value:this.inputs[v.id]};body['inputs']=values;}if(action==='compare'){const c=this.items.find(v=>v.id===this.comparisonId);if(!c)return;body['comparison']={id:c.id,revision:c.revision};}this.command(action,body);}
 command(action:string,body:Record<string,unknown>){if(this.pending||this.busy)return;this.pending={action,id:this.selected?.id??null,key:crypto.randomUUID(),body};this.retry();}
 retry(){if(!this.pending||this.busy)return;this.busy=true;this.error='';this.client.execute(this.pending).subscribe({next:r=>{this.output=r;this.message='نتیجه ثبت شد؛ فعال‌سازی مالی انجام نشده است.';if(r.id&&r.definition){this.selected=r;this.definition=JSON.parse(JSON.stringify(r.definition));}this.pending=null;this.busy=false;this.load();},error:e=>{this.busy=false;this.error=e.status===409?'تعارض نسخه یا شناسه عملیات؛ نسخه را بازخوانی کنید.':e.error?.code?'خطای ساختار: '+e.error.code:'عملیات ناموفق یا نتیجه نامشخص؛ شناسه را پیگیری کنید.';if(e.status>=400&&e.status<500)this.pending=null;}});}
 recover(){this.busy=true;this.client.recover(this.recoveryKey).subscribe({next:r=>{this.output=r;this.busy=false;if(this.pending?.key===this.recoveryKey)this.pending=null;},error:()=>{this.busy=false;this.error='نتیجه قابل بازیابی نیست؛ عدم ثبت اثبات نمی‌شود.';}});}
 history(){if(this.selected)this.client.history(this.selected.id).subscribe({next:r=>this.output=r,error:()=>this.error='تاریخچه قابل دریافت نیست.'});}
}

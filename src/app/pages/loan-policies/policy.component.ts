import { CommonModule } from '@angular/common';
import { Component,OnInit,OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule,HttpErrorResponse } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { CatalogClient,CatalogRecord } from '../loan-catalog/catalog.client';
import { PolicyClient,PolicyVersion,PolicyField,PolicyCommand } from './policy.client';
import { PolicyFormulaPickerComponent } from '../versioned-formulas/policy-formula-picker.component';
interface FieldEditor{field:PolicyField;raw:string;unit:string;}
@Component({standalone:true,imports:[CommonModule,FormsModule,HttpClientModule,RouterModule,ButtonModule,InputTextModule,PageFrameComponent,PolicyFormulaPickerComponent],template:`
<loan-page-frame title="نسخه‌های قوانین وام" description="تنها پیش‌نویس تعریف قانون؛انتشار و اجرای مالی مسدود است." [loading]="loading" [error]="error">
<div dir="rtl"><nav><a routerLink="/loan/configuration/loan-types">انواع وام</a> <a routerLink="/loan/configuration/formula-definitions">تعریف فرمول‌ها</a></nav>
<p role="status">تأیید سازمانی، سیاست تاریخ اثر Q02، تقویم Q05، تخصیص Q06 و فرمول/گردکردن Q07 هنوز لازم‌اند. پیش‌نویس قانون فعال مالی نیست.</p>
<form (ngSubmit)="load(0)"><label for="policy-type-search">جستجوی نوع وام</label><input id="policy-type-search" name="search" [(ngModel)]="typeSearch" [disabled]="busy"><button type="button" (click)="loadTypes()" [disabled]="busy">جستجوی نوع</button>
<label for="policy-type">نوع وام</label><select id="policy-type" name="type" [(ngModel)]="loanTypeId" [disabled]="busy"><option value="">همه / انتخاب کنید</option><option *ngFor="let t of types" [value]="t.id">{{t.code}} — {{t.title}}</option></select><p>تا ۱۰۰ نتیجه؛برای محدود کردن،جستجو کنید. رکورد غیرفعال حذف نشده است.</p><button pButton [disabled]="busy">نمایش</button></form>
<p *ngIf="loaded&&!items.length&&!error" role="status">نسخه‌ای یافت نشد.</p>
<table *ngIf="items.length"><caption>نسخه‌های محفوظ</caption><thead><tr><th>نسخه</th><th>وضعیت</th><th>اعتبار پیشنهادی</th><th>عملیات</th></tr></thead><tbody><tr *ngFor="let v of items"><td>{{v.version}} / بازنگری {{v.revision}}</td><td>{{v.lifecycle==='draft'?'پیش‌نویس؛تأیید نشده':'نسخه تاریخی؛اجرا در این برش مجاز نیست'}}</td><td>{{v.effectiveFrom}} — {{v.effectiveTo}}</td><td><button type="button" (click)="open(v)" [disabled]="busy">مشاهده / ویرایش</button><button type="button" (click)="open(v,true)" [disabled]="busy">کپی در پیش‌نویس جدید</button><button type="button" (click)="showHistory(v)" [disabled]="busy">مقایسه / تاریخچه</button><a [routerLink]="['/loan/configuration/loan-policies',v.id,'review']">اعتبارسنجی و شبیه‌سازی ایمن</a></td></tr></tbody></table>
<nav aria-label="صفحه‌بندی نسخه‌ها"><button type="button" (click)="load(offset-20)" [disabled]="busy||!offset">قبلی</button><button type="button" (click)="load(offset+20)" [disabled]="busy||!hasMore">بعدی</button></nav><button type="button" (click)="newDraft()" [disabled]="busy||!loanTypeId||!fields.length">پیش‌نویس جدید</button>
<form *ngIf="editing" #form="ngForm" (ngSubmit)="save(form.valid===true)"><fieldset [disabled]="busy||!!selected&&selected.lifecycle!=='draft'&&!copying"><legend>{{copying?'کپی بدون تغییر منبع':'تعریف پیش‌نویس'}}</legend>
<p *ngIf="selected">هویت نسخه {{selected.id}}؛نسخه {{selected.version}}؛بازنگری {{selected.revision}}</p>
<label for="policy-from">شروع اعتبار پیشنهادی (YYYY-MM-DD)</label><input pInputText id="policy-from" name="from" [(ngModel)]="effectiveFrom" required pattern="[0-9]{4}-[0-9]{2}-[0-9]{2}"><label for="policy-to">پایان اعتبار پیشنهادی</label><input pInputText id="policy-to" name="to" [(ngModel)]="effectiveTo" required pattern="[0-9]{4}-[0-9]{2}-[0-9]{2}">
<p>فرمت تاریخ صرفاً قرارداد انتقال است؛تقویم و مرز اعتبار بانکی تأیید نشده‌اند. پارامتر حذف‌شده در پیش‌نویس به معنی مجوز اجرای بدون شرط نیست.</p>
<ng-container *ngIf="!copying"><label for="policy-field">پارامتر رسمی</label><select id="policy-field" name="field" [(ngModel)]="fieldKey"><option value="">انتخاب</option><option *ngFor="let f of fields" [value]="f.key">{{f.label}} — خط {{f.line}}</option></select><button type="button" (click)="addField()">افزودن پارامتر</button>
<section *ngFor="let e of editors;let i=index"><label [for]="'policy-value-'+i">{{e.field.label}} ({{e.field.shape}})</label>
<loan-policy-formula-picker *ngIf="e.field.shape==='reference'&&e.field.key.toLowerCase().includes('formula')" [field]="e.field.key" (reference)="e.raw=$event"/>
<select *ngIf="e.field.shape==='boolean'||e.field.shape.includes('|');else textValue" [id]="'policy-value-'+i" [name]="'value'+i" [(ngModel)]="e.raw" required><option value="">انتخاب کنید</option><option *ngFor="let option of choices(e.field)" [value]="option">{{option}}</option></select>
<ng-template #textValue><textarea [id]="'policy-value-'+i" [name]="'value'+i" [(ngModel)]="e.raw" required [attr.aria-describedby]="'policy-help-'+i" dir="ltr"></textarea></ng-template>
<p [id]="'policy-help-'+i">{{help(e.field)}}</p><ng-container *ngIf="e.field.shape==='decimal'"><label [for]="'policy-unit-'+i">واحد صریح مقدار</label><input [id]="'policy-unit-'+i" [name]="'unit'+i" [(ngModel)]="e.unit" required></ng-container><button type="button" (click)="editors.splice(i,1)">حذف از این پیش‌نویس</button></section></ng-container>
<p *ngIf="copying">تنظیمات منبع عیناً کپی می‌شوند؛تغییرات در ویرایش بعدی با تاریخچه مستقل انجام می‌شوند.</p><button pButton [disabled]="busy">{{copying?'ایجاد کپی':'ذخیره پیش‌نویس'}}</button></fieldset></form>
<p *ngIf="success" role="status">{{success}}</p><section *ngIf="pending"><p role="alert">نتیجه نامعلوم؛عملیات تازه آغاز نکنید. شناسه {{pending.key}}</p><button type="button" (click)="sendPending()" [disabled]="loading">تلاش مجدد همان ورودی</button><button type="button" (click)="recover()" [disabled]="loading">بازیابی نتیجه</button></section>
<ul *ngIf="selected?.rangeDiagnostics?.length"><li *ngFor="let d of selected?.rangeDiagnostics">نسخه {{d.versionId}}: {{d.diagnostic}}؛فعال‌سازی مسدود</li></ul>
<section *ngIf="history.length"><h2>مقایسه تغییرات محفوظ</h2><article *ngFor="let h of history"><p>{{h.recordedAt}}؛{{h.actorRef}}؛{{h.action}}</p><h3>قبل</h3><pre dir="ltr">{{h.before|json}}</pre><h3>بعد</h3><pre dir="ltr">{{h.after|json}}</pre></article></section>
</div></loan-page-frame>`})
export class PolicyComponent implements OnInit,OnDestroy{
 items:PolicyVersion[]=[];types:CatalogRecord[]=[];fields:PolicyField[]=[];editors:FieldEditor[]=[];history:any[]=[];
 loanTypeId='';typeSearch='';fieldKey='';effectiveFrom='';effectiveTo='';offset=0;hasMore=false;loaded=false;loading=false;editing=false;copying=false;error='';success='';selected:PolicyVersion|null=null;pending:PolicyCommand|null=null;
 private subscriptions=new Subscription();get busy(){return this.loading||!!this.pending;}
 constructor(private client:PolicyClient,private catalog:CatalogClient){}
 ngOnInit(){this.subscriptions.add(this.client.fields().subscribe({next:r=>this.fields=r.fields,error:e=>this.error=this.explain(e)}));this.loadTypes();this.load(0);}
 ngOnDestroy(){this.subscriptions.unsubscribe();}
 private explain(e:HttpErrorResponse){return (e.error?.path?e.error.path+': ':'')+apiErrorMessages(e).map(x=>x.message).join(' ');}
 loadTypes(){this.subscriptions.add(this.catalog.list('types',{...(this.typeSearch?{search:this.typeSearch}:{}),limit:'100'}).subscribe({next:r=>this.types=r.items,error:e=>this.error=this.explain(e)}));}
 load(offset:number){if(this.pending)return;this.loading=true;this.error='';this.offset=Math.max(0,offset);this.subscriptions.add(this.client.list(this.loanTypeId,this.offset).subscribe({next:r=>{this.items=r.items;this.hasMore=r.hasMore;this.loaded=true;this.loading=false;},error:e=>{this.items=[];this.error=this.explain(e);this.loading=false;}}));}
 newDraft(){if(this.busy||!this.loanTypeId)return;this.selected=null;this.editors=[];this.effectiveFrom='';this.effectiveTo='';this.copying=false;this.editing=true;this.history=[];this.error='';}
 open(v:PolicyVersion,copy=false){if(this.busy||!this.fields.length)return;this.loading=true;this.subscriptions.add(this.client.read(v.id).subscribe({next:r=>{if(Object.keys(r.configuration).some(key=>!this.fields.some(f=>f.key===key))){this.loading=false;this.error='تعریف پارامتر سرور با فرم سازگار نیست؛ویرایش مسدود شد.';return;}this.selected=r;this.loanTypeId=r.loanTypeId;this.copying=copy;this.effectiveFrom=r.effectiveFrom;this.effectiveTo=r.effectiveTo;this.editors=Object.entries(r.configuration).map(([key,value])=>{const field=this.fields.find(f=>f.key===key);if(!field)throw new Error('Unknown server field');return{field,raw:field.shape==='decimal'?String((value as any).value):typeof value==='string'?value:JSON.stringify(value),unit:field.shape==='decimal'?(value as any).unit:''};});this.editing=true;this.loading=false;},error:e=>{this.error=this.explain(e);this.loading=false;}}));}
 choices(f:PolicyField){return f.shape==='boolean'?['true','false']:f.shape.split('|');}
 help(f:PolicyField){return f.shape==='decimal'?'رشته دهدهی دقیق؛واحد را صریح وارد کنید.':f.shape==='reference'?'JSON: {"id":"شناسه معتبر","revision":"نسخه"}؛صرف ثبت،اعتبار مرجع را اثبات نمی‌کند.':['integer','text'].includes(f.shape)||f.shape.includes('|')||f.shape==='boolean'?'مقدار صریح طبق عنوان؛هیچ پیش‌فرض مالی اعمال نمی‌شود.':'آرایه JSON ساختاری؛مرجع‌ها و مقادیر تنها تعریف پیش‌نویس هستند. اعتبار خارجی در فعال‌سازی باید تأیید شود.';}
 addField(){const field=this.fields.find(f=>f.key===this.fieldKey);if(field&&!this.editors.some(e=>e.field.key===field.key))this.editors.push({field,raw:'',unit:''});}
 save(valid:boolean){if(this.busy||!valid||!this.loanTypeId){this.error='نوع وام،تاریخ‌ها و مقدار پارامترها را بررسی کنید.';return;}try{
  const configuration=this.copying?this.selected!.configuration:Object.fromEntries(this.editors.map(e=>[e.field.key,e.field.shape==='decimal'?{value:e.raw,unit:e.unit}:e.field.shape==='text'||e.field.shape.includes('|')?e.raw:JSON.parse(e.raw)]));
  const action=this.copying?'copy':this.selected?'edit':'create';const body={effectiveFrom:this.effectiveFrom,effectiveTo:this.effectiveTo,configuration,...(action==='edit'?{expectedRevision:this.selected!.revision}:{loanTypeId:this.loanTypeId})};
  this.pending={action,id:this.selected?.id??null,key:crypto.randomUUID(),body:JSON.parse(JSON.stringify(body))};this.sendPending();
 }catch{this.error='قالب JSON یا عدد پارامتر معتبر نیست.';}}
 sendPending(){if(!this.pending||this.loading)return;this.loading=true;this.error='';this.subscriptions.add(this.client.write(this.pending).subscribe({next:r=>this.completed(r),error:e=>this.failed(e)}));}
 recover(){if(!this.pending||this.loading)return;this.loading=true;this.subscriptions.add(this.client.recover(this.pending.key).subscribe({next:r=>this.completed(r),error:e=>{this.error=this.explain(e);this.loading=false;}}));}
 private completed(r:PolicyVersion){this.pending=null;this.loading=false;this.editing=false;this.selected=r;this.success='پیش‌نویس ذخیره شد؛انتشار و اجرای مالی مجاز نیست.';this.load(0);}
 private failed(e:HttpErrorResponse){this.loading=false;this.error=this.explain(e);if(e.status>=400&&e.status<500){this.pending=null;this.editing=false;if(e.status===409)this.error+=' نسخه ممکن است روی دستگاه دیگر تغییر کرده باشد؛دوباره باز کنید.';}}
 showHistory(v:PolicyVersion){if(this.busy)return;this.subscriptions.add(this.client.history(v.id).subscribe({next:r=>this.history=r,error:e=>this.error=this.explain(e)}));}
}

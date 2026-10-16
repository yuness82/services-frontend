import { CommonModule } from '@angular/common';
import { Component,EventEmitter,Input,Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormulaClient,FormulaVersion } from './formula.client';
@Component({selector:'loan-policy-formula-picker',standalone:true,imports:[CommonModule,FormsModule],template:`
<fieldset><legend>مرجع نسخه‌دار فرمول</legend><button type="button" (click)="load()">دریافت نسخه‌های سازگار</button><label>نسخه <select [(ngModel)]="id" [ngModelOptions]="{standalone:true}"><option value="">انتخاب کنید</option><option *ngFor="let v of versions" [value]="v.id">{{v.definition.purpose}} / {{v.version}} / {{v.revision}} — {{v.definition.result.unit}}</option></select></label><button type="button" (click)="select()" [disabled]="!id">ثبت مرجع ثابت</button><p role="status">{{message}}</p><p>واحد و تأیید بانکی هنوز باید بررسی شوند؛ پیش‌نویس فرمول فعال مالی نیست.</p></fieldset>`})
export class PolicyFormulaPickerComponent{
 @Input()field='';@Output()reference=new EventEmitter<string>();versions:FormulaVersion[]=[];id='';message='';
 constructor(private client:FormulaClient){}
 load(){const mapping:Record<string,string>={amountFormula:'total-loan',capacityFormula:'repayment-capacity',insuranceFormula:'total-insurance',interestFormula:'total-interest',feeFormula:'total-fee',durationFormula:'repayment-duration'};this.client.list().subscribe({next:r=>{this.versions=r.items.filter(v=>v.definition.purpose===mapping[this.field]&&v.definition.result.type==='decimal');this.message=this.versions.length?'نسخه‌ها دریافت شدند.':'نسخه سازگاری یافت نشد.';},error:()=>{this.versions=[];this.message='مجوز یا سرویس فرمول قابل تأیید نیست.';}});}
 select(){const v=this.versions.find(v=>v.id===this.id);if(v)this.reference.emit(JSON.stringify({id:v.id,revision:v.revision}));}
}

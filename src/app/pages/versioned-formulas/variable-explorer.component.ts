import { CommonModule } from '@angular/common';
import { Component,Input,Output,EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { FormulaVariable } from './formula.client';
import { unitLabel,originLabel,variableHelp } from './formula-presentation';
@Component({selector:'loan-variable-explorer',standalone:true,imports:[ReferenceUiModule,CommonModule,FormsModule],
 template:`<section aria-label="انتخاب متغیر برای این بخش عبارت">
 <label>جستجوی متغیر با نام یا کد<input pInputText type="search" [(ngModel)]="search" (input)="$event.stopPropagation()" placeholder="مثلاً شماره قسط"></label>
 <label>منشأ متغیر<p-dropdown [(ngModel)]="origin" [options]="originChoices" optionLabel="label" optionValue="value" [autoDisplayFirst]="false" [style]="{width:'100%'}" (onChange)="$event.originalEvent?.stopPropagation()"></p-dropdown></label>
 <p *ngIf="!variables.length">فهرست مجاز متغیرها دریافت نشده است؛ متغیر جایگزین ساخته نمی‌شود.</p>
 <p *ngIf="variables.length&&!matches.length">متغیری با این جستجو یافت نشد؛ نام یا کد دیگری را جستجو کنید.</p>
 <ul><li *ngFor="let v of matches"><strong>{{v.label}}</strong><p>{{help(v)}}</p>
 <p>{{originName(v.origin)}} · {{v.type==='decimal'?'عدد اعشاری':v.type==='boolean'?'درست / نادرست':v.type}} · {{unit(v.unit)}}</p>
 <button pButton type="button" (click)="selected.emit(v)" [disabled]="disabled">درج {{v.label}}</button>
 <details><summary>کد و مرجع متغیر</summary><bdi>{{v.id}}</bdi><p>{{v.requirement}}</p><bdi>{{v.unit}}</bdi></details></li></ul>
 </section>`,styles:[`:host{display:block}ul{list-style:none;padding:0;max-height:24rem;overflow:auto}li{padding:.75rem;border-bottom:1px solid var(--loan-line);line-height:1.8}label{display:block;margin-block:.5rem}input,select{width:100%}p{margin-block:.4rem}button{margin-block:.3rem}`]})
export class VariableExplorerComponent{
 readonly originChoices=[{value:'',label:'همه منشأها'},{value:'internal',label:'سامانه وام'},{value:'hr-payroll',label:'منابع انسانی و حقوق'}];
 @Input()variables:FormulaVariable[]=[];@Input()disabled=false;@Output()selected=new EventEmitter<FormulaVariable>();
 search='';origin='';unit=unitLabel;originName=originLabel;help=variableHelp;
 get matches(){const q=this.search.trim().toLocaleLowerCase();return this.variables.filter(v=>(!this.origin||v.origin===this.origin)&&(!q||v.label.toLocaleLowerCase().includes(q)||v.id.toLocaleLowerCase().includes(q)));}
}

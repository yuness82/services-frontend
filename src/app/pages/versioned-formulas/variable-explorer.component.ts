import { CommonModule } from '@angular/common';
import { Component,Input,Output,EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { FormulaVariable } from './formula.client';
import { unitLabel,originLabel,variableHelp } from './formula-presentation';
@Component({selector:'loan-variable-explorer',standalone:true,imports:[ReferenceUiModule,CommonModule,FormsModule],
 template:`<section aria-label="انتخاب متغیر برای این بخش عبارت" class="var-explorer">
 <div class="var-explorer-filters">
  <label>جستجوی متغیر<input pInputText type="search" [(ngModel)]="search" (input)="$event.stopPropagation()" placeholder="مثلاً حقوق، سابقه، شماره قسط"></label>
  <label>منشأ<p-dropdown [(ngModel)]="origin" [options]="originChoices" optionLabel="label" optionValue="value" [autoDisplayFirst]="false" [style]="{width:'100%'}" (onChange)="$event.originalEvent?.stopPropagation()"></p-dropdown></label>
 </div>
 <p *ngIf="!variables.length">فهرست متغیرها دریافت نشده است.</p>
 <p *ngIf="variables.length&&!matches.length">متغیری با این جستجو یافت نشد.</p>
 <ul><li *ngFor="let v of matches" class="var-item">
  <div class="var-info">
   <strong>{{v.label}}</strong>
   <small>{{originName(v.origin)}} · {{unit(v.unit)}}</small>
  </div>
  <button pButton type="button" icon="pi pi-check" class="p-button-sm" (click)="selected.emit(v)" [disabled]="disabled">انتخاب</button>
 </li></ul>
 </section>`,styles:[`:host{display:block}.var-explorer-filters{display:grid;grid-template-columns:1fr 12rem;gap:.75rem;margin-bottom:.5rem}ul{list-style:none;padding:0;margin:0;max-height:20rem;overflow:auto;border:1px solid var(--loan-line);border-radius:.5rem}.var-item{display:flex;align-items:center;justify-content:space-between;gap:.75rem;padding:.65rem .85rem;border-bottom:1px solid var(--loan-line)}.var-item:last-child{border-bottom:0}.var-info{display:flex;flex-direction:column;gap:.2rem}.var-info small{color:var(--loan-muted,#64748b)}label{display:block}input{width:100%}@media(max-width:600px){.var-explorer-filters{grid-template-columns:1fr}}`]})
export class VariableExplorerComponent{
 readonly originChoices=[{value:'',label:'همه منشأها'},{value:'internal',label:'سامانه وام'},{value:'hr-payroll',label:'منابع انسانی و حقوق'}];
 @Input()variables:FormulaVariable[]=[];@Input()disabled=false;@Output()selected=new EventEmitter<FormulaVariable>();
 search='';origin='';unit=unitLabel;originName=originLabel;help=variableHelp;
 get matches(){const q=this.search.trim().toLocaleLowerCase();return this.variables.filter(v=>(!this.origin||v.origin===this.origin)&&(!q||v.label.toLocaleLowerCase().includes(q)||v.id.toLocaleLowerCase().includes(q)));}
}

import { CommonModule } from '@angular/common';
import { Component,Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormulaNode,FormulaVariable,FormulaVersion } from './formula.client';
export const literal=():FormulaNode=>({kind:'literal',type:'decimal',unit:'scalar',value:'0'});
@Component({selector:'loan-expression-editor',standalone:true,imports:[CommonModule,FormsModule],template:`
<fieldset *ngIf="depth<24"><legend>عبارت {{depth+1}}</legend>
<label>نوع عبارت <select [ngModel]="node.kind" (ngModelChange)="change($event)"><option value="literal">عدد صریح</option><option value="variable">متغیر</option><option value="formula">نسخه فرمول</option><option value="binary">عملگر</option><option value="function">تابع</option><option value="if">شرط</option></select></label>
<ng-container *ngIf="node.kind==='literal'"><label>عدد ده‌دهی <input [(ngModel)]="node.value" inputmode="decimal"></label><label>واحد صریح <input [(ngModel)]="node.unit"></label></ng-container>
<label *ngIf="node.kind==='variable'">متغیر <select [(ngModel)]="node.id"><option value="">انتخاب کنید</option><option *ngFor="let v of variables" [value]="v.id">{{v.label}} — {{v.unit}} — {{v.availability}}</option></select></label>
<ng-container *ngIf="node.kind==='formula'"><label>نسخه مرجع <select [(ngModel)]="node.id" (ngModelChange)="pin(node)"><option value="">انتخاب کنید</option><option *ngFor="let v of versions" [value]="v.id">{{v.definition.purpose}} / {{v.version}} / {{v.revision}}</option></select></label><span>بازبینی ثابت: {{node.revision}}</span></ng-container>
<ng-container *ngIf="node.kind==='binary'"><label>عملگر <select [(ngModel)]="node.op"><option *ngFor="let op of operators" [value]="op">{{op}}</option></select></label><loan-expression-editor [node]="node.left" [variables]="variables" [versions]="versions" [depth]="depth+1"/><loan-expression-editor [node]="node.right" [variables]="variables" [versions]="versions" [depth]="depth+1"/></ng-container>
<ng-container *ngIf="node.kind==='function'"><label>تابع <select [(ngModel)]="node.name" (ngModelChange)="functionArgs(node)"><option value="abs">قدر مطلق</option><option value="min">کمینه</option><option value="max">بیشینه</option></select></label><loan-expression-editor *ngFor="let a of node.args" [node]="a" [variables]="variables" [versions]="versions" [depth]="depth+1"/></ng-container>
<ng-container *ngIf="node.kind==='if'"><p>شرط / نتیجه درست / نتیجه نادرست</p><loan-expression-editor [node]="node.condition" [variables]="variables" [versions]="versions" [depth]="depth+1"/><loan-expression-editor [node]="node.then" [variables]="variables" [versions]="versions" [depth]="depth+1"/><loan-expression-editor [node]="node.else" [variables]="variables" [versions]="versions" [depth]="depth+1"/></ng-container>
</fieldset><p *ngIf="depth>=24" role="alert">حد عمق عبارت رسیده است.</p>`})
export class ExpressionEditorComponent{
 @Input()node:FormulaNode=literal();@Input()variables:FormulaVariable[]=[];@Input()versions:FormulaVersion[]=[];@Input()depth=0;
 operators=['+','-','*','/','<','>','=','<=','>='];
 change(kind:string){const next=kind==='variable'?{kind,id:''}:kind==='formula'?{kind,id:'',revision:'1'}:kind==='binary'?{kind,op:'+',left:literal(),right:literal()}:kind==='function'?{kind,name:'abs',args:[literal()]}:kind==='if'?{kind,condition:{kind:'binary',op:'=',left:literal(),right:literal()},then:literal(),else:literal()}:literal();Object.keys(this.node).forEach(k=>delete(this.node as any)[k]);Object.assign(this.node,next);}
 pin(n:{id:string;revision:string}){n.revision=this.versions.find(v=>v.id===n.id)?.revision??'1';}
 functionArgs(n:{name:string;args:FormulaNode[]}){n.args=n.name==='abs'?[n.args[0]??literal()]:[n.args[0]??literal(),n.args[1]??literal()];}
}

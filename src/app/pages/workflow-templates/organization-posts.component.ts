import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TreeNode } from 'primeng/api';
import { TreeModule } from 'primeng/tree';
import { environment } from '../../../environments/environment';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { LoanAdministrationNavComponent } from '../../shared/loan-administration-nav.component';
import { timeout } from 'rxjs/operators';

type Role = 'ACTIONER'|'CHIEF'|'MANAGER'|'DEPUTY'|'COMMANDER'|'ASSISTANT';
interface Unit { id:number; parentId:number|null; title:string; hasChildren:boolean; assignable:boolean; }
interface Post { id:number; title:string; priority:number|null; }
interface Assignment { role:Role; postId:number|null; priority:number; }
interface State { unitId:number; revision:number; assignments:Assignment[]; posts:Post[]; }
type UnitNode = TreeNode & { data:Unit; children?:UnitNode[]; loading?:boolean; };
const roles:{code:Role; title:string}[]=[
  {code:'ACTIONER',title:'اقدامگر'},{code:'CHIEF',title:'رئیس'},{code:'MANAGER',title:'مدیر'},
  {code:'DEPUTY',title:'جانشین'},{code:'COMMANDER',title:'فرمانده'},{code:'ASSISTANT',title:'معاون'},
];

@Component({
  standalone:true,
  imports:[CommonModule,FormsModule,RouterLink,TreeModule,LoanAdministrationNavComponent],
  templateUrl:'./organization-posts.component.html',
  styleUrls:['./organization-posts.component.scss'],
})
export class OrganizationPostsComponent implements OnInit {
  private readonly url=environment.apiUrl+'workflow-templates';
  constructor(private http:HttpClient){}

  roles=roles;
  organizationNodes:UnitNode[]=[];
  selectedNode:UnitNode|null=null;
  selectedUnit:number|null=null;
  state:State|null=null;
  assignments:Assignment[]=[];
  busy=false;
  loadingTree=false;
  loadingPosts=false;
  error='';
  treeError='';
  retryNode:UnitNode|null=null;
  notice='';
  dirty=false;

  private errorText(e:HttpErrorResponse,fallback:string){
    const message=apiErrorMessages(e).map(x=>x.message).filter(Boolean).join(' ').trim();
    return message||fallback;
  }

  ngOnInit(){this.loadRoots();}

  trackByIndex(index:number){return index;}
  trackById(index:number,item:any){return item?.id??item?.code??index;}

  private unitRequest(parentId?:number){
    const params=parentId===undefined?undefined:{parentId:String(parentId)};
    return this.http.get<Unit[]>(this.url+'/organization-posts/units',{params}).pipe(timeout(15000));
  }

  loadRoots(){
    this.loadingTree=true;
    this.treeError='';
    this.http.get<Unit[]>(this.url+'/organization-posts/units').pipe(timeout(15000)).subscribe({
      next:units=>{this.organizationNodes=(units||[]).map(unit=>this.node(unit));this.loadingTree=false;},
      error:e=>{this.treeError=this.errorText(e,'دریافت سازمان‌های ریشه از OAuth ممکن نشد. دوباره تلاش کنید.');this.loadingTree=false;},
    });
  }

  private node(unit:Unit):UnitNode{
    return {key:String(unit.id),label:unit.title,data:unit,leaf:!unit.hasChildren,selectable:unit.assignable,children:unit.hasChildren?undefined:[]};
  }

  loadChildren(event:{node:UnitNode}){
    const node=event?.node;
    if(!node?.data?.hasChildren||node.children?.length||node.loading)return;
    node.loading=true;
    this.treeError='';
    this.retryNode=node;
    this.unitRequest(node.data.id).subscribe({
      next:units=>{node.children=(units||[]).map(unit=>this.node(unit));node.leaf=node.children.length===0;node.loading=false;this.retryNode=null;},
      error:e=>{node.loading=false;this.treeError=this.errorText(e,'دریافت زیرسازمان‌ها از OAuth ممکن نشد.');},
    });
  }

  retryChildren(){
    if(this.retryNode)this.loadChildren({node:this.retryNode});
    else this.loadRoots();
  }

  chooseUnit(event:{node:UnitNode}){
    const unit=event?.node?.data;
    if(!unit?.assignable)return;
    this.selectedNode=event.node;
    this.selectedUnit=unit.id;
    this.state=null;
    this.assignments=[];
    this.error='';
    this.notice='';
    this.dirty=false;
    this.refresh();
  }

  refresh(){
    if(!this.selectedUnit)return;
    const id=this.selectedUnit;
    this.loadingPosts=true;
    this.error='';
    this.http.get<{unitId:number;revision:number;assignments:Assignment[];posts:Post[]}>(this.url+'/organization-posts/'+id).pipe(timeout(15000)).subscribe({
      next:r=>{
        if(this.selectedUnit!==id)return;
        this.state={unitId:id,revision:r.revision,assignments:r.assignments,posts:r.posts};
        this.assignments=r.assignments.map(x=>({...x}));
        this.loadingPosts=false;
        this.dirty=false;
      },
      error:e=>{
        if(this.selectedUnit!==id)return;
        this.loadingPosts=false;
        this.error=this.errorText(e,'دریافت پست‌های سازمان از OAuth ممکن نشد. دوباره تلاش کنید.');
      },
    });
  }

  add(){if(!this.state)return;this.assignments.push({role:'ACTIONER',postId:null,priority:this.assignments.length+1});this.dirty=true;}
  remove(index:number){this.assignments.splice(index,1);this.assignments.forEach((a,i)=>a.priority=i+1);this.dirty=true;}
  changed(){this.dirty=true;}
  valid(){return !!this.state&&!this.loadingPosts&&this.assignments.every(a=>a.postId!==null&&Number.isSafeInteger(a.priority)&&a.priority>0)&&new Set(this.assignments.map(a=>a.postId)).size===this.assignments.length&&new Set(this.assignments.map(a=>a.priority)).size===this.assignments.length;}

  save(){
    if(!this.valid()||!this.selectedUnit||!this.state)return;
    const id=this.selectedUnit;
    this.busy=true;
    this.error='';
    this.notice='';
    this.http.put<{revision:number;assignments:Assignment[]}>(this.url+'/organization-posts/'+id,{expectedRevision:this.state.revision,assignments:this.assignments}).subscribe({
      next:r=>{
        if(this.selectedUnit===id&&this.state){
          this.state.revision=r.revision;
          this.state.assignments=r.assignments;
          this.assignments=r.assignments.map(x=>({...x}));
          this.dirty=false;
          this.notice='تنظیمات پست‌های این سازمان ذخیره شد.';
        }
        this.busy=false;
      },
      error:e=>{
        if(this.selectedUnit===id)this.error=this.errorText(e,'ذخیره‌سازی انجام نشد؛ وضعیت سازمان را بازخوانی کنید.');
        this.busy=false;
      },
    });
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
export interface PolicyVersion{id:string;policyId:string;loanTypeId:string;version:number;revision:string;lifecycle:'draft'|'published';effectiveFrom:string;configuration:Record<string,unknown>;sourceVersionId:string|null;rangeDiagnostics?:{versionId:string;diagnostic:string}[];activationGates?:string[];}
export interface PolicyField{key:string;label:string;line:number;shape:string;}
export interface PolicyCommand{action:'create'|'edit'|'copy';id:string|null;key:string;body:Record<string,unknown>;}
@Injectable({providedIn:'root'})
export class PolicyClient{
 private base=environment.apiUrl.replace(/\/$/,'')+'/loan-policies';
 constructor(private http:HttpClient){}
 fields(){return this.http.get<{fields:PolicyField[];activationGates:string[]}>(this.base+'/fields');}
 list(loanTypeId:string,offset:number,limit=10){return this.http.get<{items:PolicyVersion[];hasMore:boolean;total?:number}>(this.base,{params:{...(loanTypeId?{loanTypeId}:{}),offset:String(offset),limit:String(limit)}});}
 read(id:string){return this.http.get<PolicyVersion>(this.base+'/'+id);}
 history(id:string){return this.http.get<{actorRef:string;action:string;before:unknown;after:unknown;recordedAt:string}[]>(this.base+'/'+id+'/history');}
 recover(key:string){return this.http.get<PolicyVersion>(this.base+'/operations/'+key);}
 write(c:PolicyCommand){const options={headers:{'Idempotency-Key':c.key}};return c.action==='edit'?this.http.patch<PolicyVersion>(this.base+'/'+c.id,c.body,options):this.http.post<PolicyVersion>(this.base+(c.action==='copy'?'/'+c.id+'/copies':''),c.body,options);}
}

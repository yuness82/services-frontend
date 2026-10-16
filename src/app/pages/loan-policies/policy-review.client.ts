import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
export type ReviewKind='validate'|'simulate'|'compare'|'impact'|'readiness'|'evidence';
export interface PolicyFinding{severity:'ERROR'|'WARNING'|'APPROVAL_REQUIRED'|'EXTERNAL_DEPENDENCY';code:string;parameter:string;requirement:string;sourceLine:number;message:string;}
export interface ReviewResult{reviewId:string;kind:ReviewKind;createdAt:string;policyReference:{id:string;revision:string};policyFingerprint:string;resultFingerprint:string;findings?:PolicyFinding[];validation?:{findings:PolicyFinding[];structuralStatus:string};structuralStatus?:string;reviewPreparation?:string;financialActivation?:string;[key:string]:unknown;}
export interface ReviewHistory{id:string;kind:ReviewKind;revision:string;createdAt:string;resultFingerprint:string;}
export interface ReviewCommand{id:string;kind:ReviewKind;key:string;body:Record<string,unknown>;}
@Injectable({providedIn:'root'})
export class PolicyReviewClient{
 private base=environment.apiUrl.replace(/\/$/,'')+'/loan-policy-reviews';
 constructor(private http:HttpClient){}
 catalog(){return this.http.get<{fields:{key:string;label:string;businessMeaning:string;line:number;requirement:string;unit:string;shape:string;requirementStatus:string;dependencies:string[];constraints:string[];approvalReason:string}[];historicalCatalogCount:number;currentCatalogCount:number}>(this.base+'/catalog');}
 execute(c:ReviewCommand){return this.http.post<ReviewResult>(`${this.base}/${c.id}/${c.kind}`,c.body,{headers:{'Idempotency-Key':c.key}});}
 history(id:string,offset:number){return this.http.get<{items:ReviewHistory[];hasMore:boolean}>(`${this.base}/${id}/history`,{params:{offset:String(offset)}});}
 record(id:string){return this.http.get<ReviewResult>(this.base+'/records/'+id);}
 recover(key:string){return this.http.get<ReviewResult>(this.base+'/operations/'+key);}
}

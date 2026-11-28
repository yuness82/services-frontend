import { Injectable } from '@angular/core';import { HttpClient } from '@angular/common/http';import { environment } from '../../../environments/environment';
export type JourneyAudience='applicant'|'guarantor'|'manager'|'administrator';
export interface JourneyView{id:string;revision:string;materialRevision:string;state:string;loanTypeRef:string;loanTypeTitle?:string;viewer:JourneyAudience;officialApplicationNumber:null;financialObligation:false;draftId?:string;subject?:any;terms?:any;termsValidation?:string;invitation?:any;policyReference?:{id:string;revision:string;fingerprint:string}|null;applicantDecision?:any;guarantors?:any[];guaranteeRequests?:any[];managerDecision?:any;managerRequired?:boolean|null;readiness?:any;draftSourceChanged?:boolean;policySourceChanged?:boolean;sourceArchived?:boolean;sourceDraftRevision?:string;workflowBinding?:{id:string;version:number;revision:number;name:string;steps:{id:string;title:string;signature:boolean}[]}|null;}
export interface CaseConfiguration {policies:{id:string;version:number;revision:string}[];workflow:{id:string;version:number;revision:number;name:string}|null}
export interface JourneyCommand{view:JourneyAudience;action:string;id:string|null;key:string;body:Record<string,unknown>;}
@Injectable({providedIn:'root'})export class JourneyClient{
 private base=environment.apiUrl.replace(/\/$/,'')+'/application-journeys';constructor(private http:HttpClient){}
 organizationTasks(){return this.http.get<unknown>(this.base+'/organizational-tasks');}
 configuration(id:string,view:JourneyAudience){return this.http.get<CaseConfiguration>(this.base+'/'+encodeURIComponent(id)+'/configuration',{params:{view}});}
 loanTypes(view:JourneyAudience){return this.http.get<{items:{id:string;code:string;title:string}[]}>(this.base+'/loan-types',{params:{view}});}
 list(view:JourneyAudience,offset:number){return this.http.get<{items:JourneyView[];hasMore:boolean}>(this.base,{params:{view,offset:String(offset)}});}
 read(id:string,view:JourneyAudience){return this.http.get<JourneyView>(this.base+'/'+id,{params:{view}});}
 history(id:string,view:JourneyAudience){return this.http.get<any[]>(this.base+'/'+id+'/history',{params:{view}});}
 notifications(id:string,view:JourneyAudience){return this.http.get<any[]>(this.base+'/'+id+'/notifications',{params:{view}});}
 recover(key:string,view:JourneyAudience){return this.http.get<JourneyView>(this.base+'/operations/'+key,{params:{view}});}
 execute(c:JourneyCommand){return this.http.post<JourneyView>(this.base+(c.id?'/'+c.id+'/'+c.action:''),c.body,{params:{view:c.view},headers:{'Idempotency-Key':c.key}});}
}

import { Inject,Injectable,InjectionToken } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
export type CatalogKind='groups'|'types';
export interface CatalogRecord {id:string;code:string;title:string;active:boolean;revision:string;groupId?:string;debtCodeRef?:string;fundTypeId?:number|null;fundTypeRef?:string|null;fundTypeTitle?:string|null;hasRule?:boolean;hasTypes?:boolean;}
export interface CatalogDocument {id:string;kind:'circular'|'notice';title:string;documentRef:string;versionRef:string;sha256:string;}
export interface CatalogCommand {kind:CatalogKind;action:'create'|'edit'|'state'|'attach-document';id:string|null;key:string;body:Record<string,unknown>;}
export const CATALOG_API_URL=new InjectionToken<string>('CATALOG_API_URL',{providedIn:'root',factory:()=>environment.apiUrl});
@Injectable({providedIn:'root'})
export class CatalogClient {
 constructor(private http:HttpClient,@Inject(CATALOG_API_URL)private base:string){}
 private url(path:string){return `${this.base}loan-catalog/${path}`;}
 list(kind:CatalogKind,query:Record<string,string>){return this.http.get<{items:CatalogRecord[];total?:number;offset:number;limit:number;hasMore:boolean}>(this.url(kind),{params:query});}
 read(kind:CatalogKind,id:string){return this.http.get<CatalogRecord>(this.url(`${kind}/${encodeURIComponent(id)}`));}
 debts(){return this.http.get<{ref:string;code:string;title:string;evidenceRef?:string}[]>(this.url('debt-codes'));}
 fundTypes(){return this.http.get<{ref:string;id:number;code:string;title:string;evidenceRef?:string}[]>(this.url('fund-types'));}
 typeChoices(){return this.http.get<{ref:string;code:string;title:string;evidenceRef?:string}[]>(this.url('type-choices'));}
 createDebtCode(body:{code:string;title:string;evidenceRef:string;externalRef?:string}){return this.http.post<{ref:string;code:string;title:string;evidenceRef:string}>(this.url('debt-codes'),body);}
 documents(id:string){return this.http.get<CatalogDocument[]>(this.url(`types/${encodeURIComponent(id)}/documents`));}
 history(kind:CatalogKind,id:string){return this.http.get<{actorRef:string;action:string;before:CatalogRecord;after:CatalogRecord;recordedAt:string}[]>(this.url(`${kind}/${encodeURIComponent(id)}/history`));}
 recover(kind:CatalogKind,key:string){return this.http.get<CatalogRecord>(this.url(`${kind}/operations/${encodeURIComponent(key)}`));}
 download(typeId:string,documentId:string){return this.http.get(this.url(`types/${encodeURIComponent(typeId)}/documents/${encodeURIComponent(documentId)}/content`),{responseType:'blob'});}
 write(c:CatalogCommand){const path=c.action==='create'?c.kind:c.action==='attach-document'?`types/${c.id}/documents`:`${c.kind}/${c.id}${c.action==='state'?'/state':''}`;const options={headers:{'Idempotency-Key':c.key}};return c.action==='edit'?this.http.patch<CatalogRecord>(this.url(path),c.body,options):this.http.post<CatalogRecord>(this.url(path),c.body,options);}
}

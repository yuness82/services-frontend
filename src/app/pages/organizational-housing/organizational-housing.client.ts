import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OrganizationalHousingClient {
    private readonly base = `${environment.apiUrl.replace(/\/$/, '')}/housing`;
    constructor(private readonly http: HttpClient) {}

    options(): Observable<any> { return this.http.get<any>(`${this.base}/options`); }
    dashboard(): Observable<any> { return this.http.get<any>(`${this.base}/dashboard`); }
    listTypes(): Observable<any[]> { return this.http.get<any[]>(`${this.base}/types`); }
    listEstates(): Observable<any[]> { return this.http.get<any[]>(`${this.base}/estates`); }
    createEstate(body: any): Observable<any> { return this.http.post<any>(`${this.base}/estates`, body); }
    listUnits(params?: Record<string, string>): Observable<any[]> { return this.http.get<any[]>(`${this.base}/units`, { params: params ?? {} }); }
    createUnit(body: any): Observable<any> { return this.http.post<any>(`${this.base}/units`, body); }
    listResidences(userId?: string): Observable<any[]> { return this.http.get<any[]>(`${this.base}/residences`, { params: userId ? { userId } : {} }); }
    assignResident(body: any): Observable<any> { return this.http.post<any>(`${this.base}/residences`, body); }
    evaluateEligibility(id: string): Observable<any> { return this.http.post<any>(`${this.base}/residences/${encodeURIComponent(id)}/evaluate`, {}); }
    listDurationRules(): Observable<any[]> { return this.http.get<any[]>(`${this.base}/duration-rules`); }
    listProjects(userId?: string): Observable<any[]> { return this.http.get<any[]>(`${this.base}/projects`, { params: userId ? { userId } : {} }); }
    addProject(body: any): Observable<any> { return this.http.post<any>(`${this.base}/projects`, body); }
    listProperties(userId?: string): Observable<any[]> { return this.http.get<any[]>(`${this.base}/properties`, { params: userId ? { userId } : {} }); }
    addProperty(body: any): Observable<any> { return this.http.post<any>(`${this.base}/properties`, body); }
    listRetirements(userId?: string): Observable<any[]> { return this.http.get<any[]>(`${this.base}/retirements`, { params: userId ? { userId } : {} }); }
    addRetirement(body: any): Observable<any> { return this.http.post<any>(`${this.base}/retirements`, body); }
    listCommittee(): Observable<any[]> { return this.http.get<any[]>(`${this.base}/committee`); }
    recordCommittee(body: any): Observable<any> { return this.http.post<any>(`${this.base}/committee`, body); }
    listEvictions(): Observable<any[]> { return this.http.get<any[]>(`${this.base}/evictions`); }
    updateEviction(id: string, body: any): Observable<any> { return this.http.patch<any>(`${this.base}/evictions/${encodeURIComponent(id)}`, body); }
    listReallocations(): Observable<any[]> { return this.http.get<any[]>(`${this.base}/reallocations`); }
    listNotifications(): Observable<any[]> { return this.http.get<any[]>(`${this.base}/notifications`); }
    listConfigs(): Observable<any[]> { return this.http.get<any[]>(`${this.base}/configs`); }
    updateConfig(key: string, value: string): Observable<any> { return this.http.patch<any>(`${this.base}/configs/${encodeURIComponent(key)}`, { value }); }
    listAudit(limit = 100): Observable<any[]> { return this.http.get<any[]>(`${this.base}/audit`, { params: { limit: String(limit) } }); }
}

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OrganizationalAssetsClient {
    private readonly base = `${environment.apiUrl.replace(/\/$/, '')}/assets`;

    constructor(private readonly http: HttpClient) {}

    options(): Observable<any> { return this.http.get<any>(`${this.base}/options`); }
    dashboard(): Observable<any> { return this.http.get<any>(`${this.base}/dashboard`); }

    listCategories(): Observable<any[]> { return this.http.get<any[]>(`${this.base}/categories`); }
    createCategory(body: any): Observable<any> { return this.http.post<any>(`${this.base}/categories`, body); }

    listAssetTypes(): Observable<any[]> { return this.http.get<any[]>(`${this.base}/types`); }
    createAssetType(body: any): Observable<any> { return this.http.post<any>(`${this.base}/types`, body); }

    listAssets(params?: Record<string, string>): Observable<any[]> { return this.http.get<any[]>(`${this.base}/items`, { params: params ?? {} }); }
    createAsset(body: any): Observable<any> { return this.http.post<any>(`${this.base}/items`, body); }
    updateAssetStatus(id: string, body: any): Observable<any> { return this.http.patch<any>(`${this.base}/items/${encodeURIComponent(id)}/status`, body); }

    listFundingSources(): Observable<any[]> { return this.http.get<any[]>(`${this.base}/funding-sources`); }
    createFundingSource(body: any): Observable<any> { return this.http.post<any>(`${this.base}/funding-sources`, body); }
    listBudgetTxs(fundingSourceId?: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/budget-txs`, { params: fundingSourceId ? { fundingSourceId } : {} });
    }
    recordBudgetTx(fundingSourceId: string, body: any): Observable<any> {
        return this.http.post<any>(`${this.base}/funding-sources/${encodeURIComponent(fundingSourceId)}/txs`, body);
    }

    listAllocations(fiscalYear?: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/allocations`, { params: fiscalYear ? { fiscalYear } : {} });
    }
    createAllocation(body: any): Observable<any> { return this.http.post<any>(`${this.base}/allocations`, body); }

    listPrograms(params?: Record<string, string>): Observable<any[]> { return this.http.get<any[]>(`${this.base}/programs`, { params: params ?? {} }); }
    createProgram(body: any): Observable<any> { return this.http.post<any>(`${this.base}/programs`, body); }
    updateProgramStatus(id: string, status: string): Observable<any> {
        return this.http.patch<any>(`${this.base}/programs/${encodeURIComponent(id)}/status`, { status });
    }

    listApplications(params?: Record<string, string>): Observable<any[]> { return this.http.get<any[]>(`${this.base}/applications`, { params: params ?? {} }); }
    submitApplication(body: any): Observable<any> { return this.http.post<any>(`${this.base}/applications`, body); }
    transitionApplication(id: string, body: any): Observable<any> {
        return this.http.patch<any>(`${this.base}/applications/${encodeURIComponent(id)}/status`, body);
    }

    listContracts(applicationId?: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/contracts`, { params: applicationId ? { applicationId } : {} });
    }
    createContract(body: any): Observable<any> { return this.http.post<any>(`${this.base}/contracts`, body); }

    listAudit(limit = 100): Observable<any[]> { return this.http.get<any[]>(`${this.base}/audit`, { params: { limit: String(limit) } }); }
}

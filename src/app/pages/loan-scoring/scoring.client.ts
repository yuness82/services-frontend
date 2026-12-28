import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ScoringClient {
    private readonly base = `${environment.apiUrl.replace(/\/$/, '')}/loan-scoring`;

    constructor(private readonly http: HttpClient) {}

    dashboard(query?: { page?: number; pageSize?: number; search?: string }): Observable<any> {
        let params = new HttpParams();
        if (query?.page) params = params.set('page', String(query.page));
        if (query?.pageSize) params = params.set('pageSize', String(query.pageSize));
        if (query?.search?.trim()) params = params.set('search', query.search.trim());
        return this.http.get(`${this.base}/dashboard`, { params });
    }

    variables(search = ''): Observable<any[]> {
        let params = new HttpParams();
        if (search.trim()) params = params.set('search', search.trim());
        return this.http.get<any[]>(`${this.base}/variables`, { params });
    }

    listTemplates(loanTypeId?: string): Observable<any[]> {
        let params = new HttpParams();
        if (loanTypeId) params = params.set('loanTypeId', loanTypeId);
        return this.http.get<any[]>(`${this.base}/templates`, { params });
    }

    listTemplatesPaged(query: { page?: number; pageSize?: number; search?: string; loanTypeId?: string }): Observable<{ items: any[]; total: number; page: number; pageSize: number }> {
        let params = new HttpParams();
        if (query.page) params = params.set('page', String(query.page));
        if (query.pageSize) params = params.set('pageSize', String(query.pageSize));
        if (query.search?.trim()) params = params.set('search', query.search.trim());
        if (query.loanTypeId) params = params.set('loanTypeId', query.loanTypeId);
        return this.http.get<{ items: any[]; total: number; page: number; pageSize: number }>(`${this.base}/templates`, { params });
    }

    createTemplate(body: any): Observable<any> {
        return this.http.post(`${this.base}/templates`, body);
    }

    updateTemplate(id: string, body: any): Observable<any> {
        return this.http.put(`${this.base}/templates/${id}`, body);
    }

    duplicateTemplate(id: string): Observable<any> {
        return this.http.post(`${this.base}/templates/${id}/duplicate`, {});
    }

    createVersion(templateId: string): Observable<any> {
        return this.http.post(`${this.base}/templates/${templateId}/versions`, {});
    }

    getTemplateVersion(versionId: string): Observable<any> {
        return this.http.get(`${this.base}/template-versions/${versionId}`);
    }

    saveParameters(versionId: string, parameters: any[]): Observable<any> {
        return this.http.put(`${this.base}/template-versions/${versionId}/parameters`, { parameters });
    }

    saveDetailRules(detailId: string, rules: any[]): Observable<any> {
        return this.http.put(`${this.base}/template-details/${detailId}/rules`, { rules });
    }

    previewDetailRules(detailId: string, body: { rules: any[]; testValue: unknown; inputs?: Record<string, any> }): Observable<any> {
        return this.http.post(`${this.base}/template-details/${detailId}/rules/preview`, body);
    }

    saveEligibilityRules(versionId: string, rules: any[]): Observable<any> {
        return this.http.put(`${this.base}/template-versions/${versionId}/eligibility-rules`, { rules });
    }

    saveRankRules(versionId: string, rules: any[]): Observable<any> {
        return this.http.put(`${this.base}/template-versions/${versionId}/rank-rules`, { rules });
    }

    transitionVersion(versionId: string, action: 'submit' | 'approve' | 'reject', comment = ''): Observable<any> {
        return this.http.post(`${this.base}/template-versions/${versionId}/${action}`, { comment });
    }

    listPeriods(loanTypeId?: string): Observable<any[]> {
        let params = new HttpParams();
        if (loanTypeId) params = params.set('loanTypeId', loanTypeId);
        return this.http.get<any[]>(`${this.base}/periods`, { params });
    }

    listPeriodsPaged(query: { page?: number; pageSize?: number; search?: string; loanTypeId?: string }): Observable<{ items: any[]; total: number; page: number; pageSize: number }> {
        let params = new HttpParams();
        if (query.page) params = params.set('page', String(query.page));
        if (query.pageSize) params = params.set('pageSize', String(query.pageSize));
        if (query.search?.trim()) params = params.set('search', query.search.trim());
        if (query.loanTypeId) params = params.set('loanTypeId', query.loanTypeId);
        return this.http.get<{ items: any[]; total: number; page: number; pageSize: number }>(`${this.base}/periods`, { params });
    }

    createPeriod(body: any): Observable<any> {
        return this.http.post(`${this.base}/periods`, body);
    }

    updatePeriod(id: string, body: any): Observable<any> {
        return this.http.put(`${this.base}/periods/${id}`, body);
    }

    executePeriod(periodId: string, body: any): Observable<any> {
        return this.http.post(`${this.base}/periods/${periodId}/execute`, body);
    }

    listExecutions(periodId?: string): Observable<any[]> {
        let params = new HttpParams();
        if (periodId) params = params.set('periodId', periodId);
        return this.http.get<any[]>(`${this.base}/executions`, { params });
    }

    listExecutionsPaged(query: { page?: number; pageSize?: number; search?: string; periodId?: string }): Observable<{ items: any[]; total: number; page: number; pageSize: number }> {
        let params = new HttpParams();
        if (query.page) params = params.set('page', String(query.page));
        if (query.pageSize) params = params.set('pageSize', String(query.pageSize));
        if (query.search?.trim()) params = params.set('search', query.search.trim());
        if (query.periodId) params = params.set('periodId', query.periodId);
        return this.http.get<{ items: any[]; total: number; page: number; pageSize: number }>(`${this.base}/executions`, { params });
    }

    cancelExecution(executionId: string): Observable<any> {
        return this.http.post(`${this.base}/executions/${executionId}/cancel`, {});
    }

    listResults(filters: Record<string, any>): Observable<{ items: any[]; total: number }> {
        let params = new HttpParams();
        for (const [k, v] of Object.entries(filters)) {
            if (v !== null && v !== undefined && v !== '') params = params.set(k, String(v));
        }
        return this.http.get<{ items: any[]; total: number }>(`${this.base}/results`, { params });
    }

    getResultDetail(id: string): Observable<any> {
        return this.http.get(`${this.base}/results/${id}`);
    }

    proposeOverride(resultId: string, body: any): Observable<any> {
        return this.http.post(`${this.base}/results/${resultId}/overrides`, body);
    }

    listOverrides(periodId?: string): Observable<any[]> {
        let params = new HttpParams();
        if (periodId) params = params.set('periodId', periodId);
        return this.http.get<any[]>(`${this.base}/overrides`, { params });
    }

    listOverridesPaged(query: { page?: number; pageSize?: number; search?: string; periodId?: string }): Observable<{ items: any[]; total: number; page: number; pageSize: number }> {
        let params = new HttpParams();
        if (query.page) params = params.set('page', String(query.page));
        if (query.pageSize) params = params.set('pageSize', String(query.pageSize));
        if (query.search?.trim()) params = params.set('search', query.search.trim());
        if (query.periodId) params = params.set('periodId', query.periodId);
        return this.http.get<{ items: any[]; total: number; page: number; pageSize: number }>(`${this.base}/overrides`, { params });
    }

    decideOverride(overrideId: string, approve: boolean): Observable<any> {
        return this.http.post(`${this.base}/overrides/${overrideId}/decide`, { approve });
    }

    listApprovals(targetId?: string): Observable<any[]> {
        let params = new HttpParams();
        if (targetId) params = params.set('targetId', targetId);
        return this.http.get<any[]>(`${this.base}/approvals`, { params });
    }

    processApproval(body: any): Observable<any> {
        return this.http.post(`${this.base}/approvals`, body);
    }

    reports(periodId?: string, comparePeriodId?: string, query?: { page?: number; pageSize?: number; search?: string }): Observable<any> {
        let params = new HttpParams();
        if (periodId) params = params.set('periodId', periodId);
        if (comparePeriodId) params = params.set('comparePeriodId', comparePeriodId);
        if (query?.page) params = params.set('page', String(query.page));
        if (query?.pageSize) params = params.set('pageSize', String(query.pageSize));
        if (query?.search?.trim()) params = params.set('search', query.search.trim());
        return this.http.get(`${this.base}/reports`, { params });
    }
}

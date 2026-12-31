import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LoanSpecialWorkflowsClient {
    private readonly base = `${environment.apiUrl.replace(/\/$/, '')}/loan-workflows`;

    constructor(private readonly http: HttpClient) {}

    options(): Observable<{ loanTypes: any[]; fundingSources: any[]; fiscalYears: any[] }> {
        return this.http.get<any>(`${this.base}/options`);
    }

    beneficiarySummary(employeeRef: string, organId?: number | null): Observable<any> {
        const params: Record<string, string> = {};
        if (organId) params['organId'] = String(organId);
        return this.http.get<any>(`${this.base}/beneficiary/${encodeURIComponent(employeeRef)}/summary`, { params });
    }

    previewValidation(body: any): Observable<any> {
        return this.http.post<any>(`${this.base}/validate`, body);
    }

    listUnitApplications(search?: string): Observable<any[]> {
        const params: Record<string, string> = search ? { search } : {};
        return this.http.get<any[]>(`${this.base}/unit-applications`, { params });
    }

    createUnitApplication(body: any): Observable<any> {
        return this.http.post<any>(`${this.base}/unit-applications`, body);
    }

    listSpecialDirectives(search?: string): Observable<any[]> {
        const params: Record<string, string> = search ? { search } : {};
        return this.http.get<any[]>(`${this.base}/special-directives`, { params });
    }

    createSpecialDirective(body: any): Observable<any> {
        return this.http.post<any>(`${this.base}/special-directives`, body);
    }

    approveException(id: string, body: { ruleId: string; justification: string }): Observable<any> {
        return this.http.post<any>(`${this.base}/special-directives/${encodeURIComponent(id)}/approve-exception`, body);
    }

    reviewSpecialDirective(id: string, body: { approve: boolean; comment?: string }): Observable<any> {
        return this.http.post<any>(`${this.base}/special-directives/${encodeURIComponent(id)}/review`, body);
    }

    getAudit(id: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/${encodeURIComponent(id)}/audit`);
    }

    searchOAuthPersonnel(q?: string, organId?: number | null): Observable<any[]> {
        const params: Record<string, string> = {};
        if (q) params['q'] = q;
        if (organId) params['organId'] = String(organId);
        return this.http.get<any[]>(`${this.base}/oauth-personnel/search`, { params });
    }

    getOAuthPersonnel(identifier: string): Observable<any> {
        return this.http.get<any>(`${this.base}/oauth-personnel/${encodeURIComponent(identifier)}`);
    }

    getLegalLimits(loanTypeId: string): Observable<{ minAmount: number | null; maxAmount: number | null; source: string }> {
        return this.http.get<any>(`${this.base}/legal-limits/${encodeURIComponent(loanTypeId)}`);
    }

    adjustAmount(applicationId: string, body: { newAmount: number; reason: string; workflowStage?: string }): Observable<any> {
        return this.http.patch<any>(`${this.base}/${encodeURIComponent(applicationId)}/amount`, body);
    }

    getAmountAudit(applicationId: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/${encodeURIComponent(applicationId)}/amount-audit`);
    }

    runSelectionCycle(body: any): Observable<any> {
        return this.http.post<any>(`${this.base}/selection/run`, body);
    }

    getUnitSelectionDashboard(organId: number, fiscalYearId?: string): Observable<any> {
        const params: Record<string, string> = { organId: String(organId) };
        if (fiscalYearId) params['fiscalYearId'] = fiscalYearId;
        return this.http.get<any>(`${this.base}/selection/unit-dashboard`, { params });
    }

    getCentralSelectionDashboard(fiscalYearId?: string): Observable<any[]> {
        const params: Record<string, string> = fiscalYearId ? { fiscalYearId } : {};
        return this.http.get<any[]>(`${this.base}/selection/central-dashboard`, { params });
    }

    getSelectionCandidates(cycleId: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/selection/cycles/${encodeURIComponent(cycleId)}/candidates`);
    }

    releaseReservation(reservationId: string): Observable<any> {
        return this.http.post<any>(`${this.base}/selection/reservations/${encodeURIComponent(reservationId)}/release`, {});
    }

    listPendingSkipApprovals(): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/selection/pending-skip-approvals`);
    }

    decideSkipApproval(candidateId: string, body: { approve: boolean; reason?: string }): Observable<any> {
        return this.http.post<any>(`${this.base}/selection/candidates/${encodeURIComponent(candidateId)}/skip-decision`, body);
    }
}

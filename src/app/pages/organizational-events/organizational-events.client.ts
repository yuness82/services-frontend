import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OrganizationalEventsClient {
    private readonly base = `${environment.apiUrl.replace(/\/$/, '')}/events`;

    constructor(private readonly http: HttpClient) {}

    options(): Observable<{
        eventCategories: any[];
        prizeCategories: any[];
        externalSources: any[];
        participationModes: Array<{ label: string; value: string }>;
        scopeTypes: Array<{ label: string; value: string }>;
        fulfillmentMethods: Array<{ label: string; value: string }>;
        budgetTxTypes: Array<{ label: string; value: string }>;
        operationStatuses?: Array<{ label: string; value: string }>;
        eventStatuses?: Array<{ label: string; value: string }>;
        raffleWorkflowStatuses?: Array<{ label: string; value: string }>;
        auditActions?: Array<{ label: string; value: string }>;
        auditEntityTypes?: Array<{ label: string; value: string }>;
        currencyUnit: string;
    }> {
        return this.http.get<any>(`${this.base}/options`);
    }

    dashboard(): Observable<any> {
        return this.http.get<any>(`${this.base}/dashboard`);
    }

    listEvents(params?: Record<string, string>): Observable<any[]> {
        return this.http.get<any[]>(this.base, { params: params ?? {} });
    }

    createEvent(body: any): Observable<any> {
        return this.http.post<any>(this.base, body);
    }

    transitionStatus(eventId: string, status: string, reason?: string): Observable<any> {
        return this.http.post<any>(`${this.base}/${encodeURIComponent(eventId)}/status`, { status, reason });
    }

    updateSchedule(eventId: string, body: any): Observable<any> {
        return this.http.patch<any>(`${this.base}/${encodeURIComponent(eventId)}/schedule`, body);
    }

    listAudienceRules(eventId: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/${encodeURIComponent(eventId)}/audience-rules`);
    }

    addAudienceRule(eventId: string, body: any): Observable<any> {
        return this.http.post<any>(`${this.base}/${encodeURIComponent(eventId)}/audience-rules`, body);
    }

    previewAudience(eventId: string): Observable<{ totalMatched: number; sample: any[]; source: string }> {
        return this.http.get<any>(`${this.base}/${encodeURIComponent(eventId)}/audience-preview`);
    }

    resolvePersonnelCodes(
        eventId: string | undefined,
        codes: string[],
    ): Observable<{
        valid: Array<{
            code: string;
            id: string;
            userName: string;
            organId: number;
            organTitle: string | null;
            postTitle: string | null;
            isActive: boolean;
            alreadyRegistered: boolean;
        }>;
        invalid: Array<{ code: string; reason: string }>;
        alreadyRegistered: Array<{
            code: string;
            id: string;
            userName: string;
            organTitle: string | null;
            postTitle: string | null;
        }>;
        summary: {
            total: number;
            validCount: number;
            newValidCount: number;
            invalidCount: number;
            alreadyRegisteredCount: number;
        };
    }> {
        return this.http.post<any>(`${this.base}/personnel/resolve`, { eventId, codes });
    }

    listActivities(eventId: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/${encodeURIComponent(eventId)}/activities`);
    }

    addActivity(eventId: string, body: any): Observable<any> {
        return this.http.post<any>(`${this.base}/${encodeURIComponent(eventId)}/activities`, body);
    }

    createExternalSource(body: { code: string; title: string }): Observable<any> {
        return this.http.post<any>(`${this.base}/external-sources`, body);
    }

    listOperationLogs(eventId?: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/operations/logs`, { params: eventId ? { eventId } : {} });
    }

    recordOperation(body: any): Observable<any> {
        return this.http.post<any>(`${this.base}/operations/record`, body);
    }

    reverseOperation(opId: string, reason?: string): Observable<any> {
        return this.http.post<any>(`${this.base}/operations/${encodeURIComponent(opId)}/reverse`, { reason });
    }

    listParticipants(eventId: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/${encodeURIComponent(eventId)}/participants`);
    }

    registerOptIn(eventId: string, userId?: string): Observable<any> {
        return this.http.post<any>(`${this.base}/${encodeURIComponent(eventId)}/register`, { userId });
    }

    cancelOptIn(eventId: string, participantId: string): Observable<any> {
        return this.http.post<any>(`${this.base}/${encodeURIComponent(eventId)}/participants/${encodeURIComponent(participantId)}/cancel`, {});
    }

    listPrizes(eventId: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/${encodeURIComponent(eventId)}/prizes`);
    }

    addPrize(eventId: string, body: any): Observable<any> {
        return this.http.post<any>(`${this.base}/${encodeURIComponent(eventId)}/prizes`, body);
    }

    listBudgetTxs(eventId: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/${encodeURIComponent(eventId)}/budget-txs`);
    }

    addBudgetTx(eventId: string, body: any): Observable<any> {
        return this.http.post<any>(`${this.base}/${encodeURIComponent(eventId)}/budget-txs`, body);
    }

    freezeParticipants(eventId: string): Observable<any> {
        return this.http.post<any>(`${this.base}/${encodeURIComponent(eventId)}/freeze`, {});
    }

    executeDraw(eventId: string, rerunReason?: string): Observable<any> {
        return this.http.post<any>(`${this.base}/${encodeURIComponent(eventId)}/draw`, { rerunReason });
    }

    listDraws(eventId: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/${encodeURIComponent(eventId)}/draws`);
    }

    listWinners(eventId?: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/winners/all`, { params: eventId ? { eventId } : {} });
    }

    approveWinner(winnerId: string, approve: boolean, disqualificationReason?: string): Observable<any> {
        return this.http.post<any>(`${this.base}/winners/${encodeURIComponent(winnerId)}/approve`, { approve, disqualificationReason });
    }

    updateFulfillment(winnerId: string, body: { status: string; fulfillmentRef?: string; notes?: string }): Observable<any> {
        return this.http.post<any>(`${this.base}/winners/${encodeURIComponent(winnerId)}/fulfillment`, body);
    }

    listAudit(eventId?: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/audit/logs`, { params: eventId ? { eventId } : {} });
    }
}

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment';
export type AssessmentAudience = 'applicant' | 'administrator';
export interface CheckView {
    id: string;
    requirement: string;
    sourceLines: string;
    parameter: string | null;
    context: any;
    policyReference: any;
    evidenceSource: string | null;
    evidenceTimestamp: string | null;
    result:
        | 'PASS'
        | 'FAIL'
        | 'WARNING'
        | 'AUTHORIZATION_REQUIRED'
        | 'EVIDENCE_UNAVAILABLE'
        | 'POLICY_UNRESOLVED'
        | 'NOT_APPLICABLE';
    reason: string;
    blocksProgression: boolean;
    missingDependencies: string[];
}
export interface AssessmentView {
    id: string;
    applicationId: string;
    applicationRevision: string;
    subject: any;
    assessedAt: string;
    fingerprint: string;
    checks: CheckView[];
    readiness: any;
    currentReadiness?: any;
    freshness?: { state: string; reasons: string[] };
    requiresFreshAssessment?: boolean;
    evidenceProvenance: any[];
}
export interface AssessmentCommand {
    id: string;
    key: string;
    view: AssessmentAudience;
    body: { expectedRevision: string };
}
@Injectable({ providedIn: 'root' })
export class AssessmentClient {
    private base = environment.apiUrl.replace(/\/$/, '') + '/application-assessments';
    constructor(private http: HttpClient) {}
    assess(c: AssessmentCommand) {
        return this.http.post<AssessmentView>(`${this.base}/${c.id}?view=${c.view}`, c.body, {
            headers: new HttpHeaders({ 'Idempotency-Key': c.key }),
        });
    }
    history(id: string, view: AssessmentAudience) {
        return this.http.get<any[]>(`${this.base}/${id}/history?view=${view}`);
    }
    read(id: string, a: string, view: AssessmentAudience) {
        return this.http.get<AssessmentView>(`${this.base}/${id}/${a}?view=${view}`);
    }
    recover(c: AssessmentCommand) {
        return this.http.get<AssessmentView>(`${this.base}/${c.id}/operations/${c.key}?view=${c.view}`);
    }
    batch(view: AssessmentAudience, items: { id: string; operationId: string; expectedRevision: string }[]) {
        return this.http.post<{ atomicBatch: false; officialGroupReview: false; results: any[] }>(
            `${this.base}/batch?view=${view}`,
            { items },
        );
    }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
export interface ReviewTarget {
    type: 'policy' | 'formula';
    versionId: string;
    revision: string;
}
export interface ReviewCase {
    id: string;
    revision: string;
    state: string;
    target: ReviewTarget;
    targetId: string;
    sourceSnapshot: any;
    contentFingerprint: string;
    authorRef: string;
    reviewerRef: string | null;
    generation: number;
    submissionTimestamp?: string | null;
    sourceState?: string;
    diagnostics?: any;
    lastComparison?: any;
    lastEventId: string;
    formallyApproved: false;
    financiallyActive: false;
}
export interface ReviewEvent {
    id: string;
    revision: string;
    actorRef: string;
    action: string;
    payload: any;
    result: ReviewCase;
    recordedAt: string;
}
export interface ReviewCommand {
    action: string;
    id: string | null;
    key: string;
    body: Record<string, unknown>;
}
@Injectable({ providedIn: 'root' })
export class ReviewClient {
    private base = environment.apiUrl.replace(/\/$/, '') + '/review-cases';
    constructor(private http: HttpClient) {}
    list(offset = 0) {
        return this.http.get<{ items: ReviewCase[]; hasMore: boolean }>(this.base, {
            params: { offset: String(offset) },
        });
    }
    read(id: string) {
        return this.http.get<ReviewCase>(this.base + '/' + id);
    }
    history(id: string) {
        return this.http.get<ReviewEvent[]>(this.base + '/' + id + '/history');
    }
    recover(key: string) {
        return this.http.get<ReviewCase>(this.base + '/operations/' + key);
    }
    export(id: string) {
        return this.http.get<unknown>(this.base + '/' + id + '/export');
    }
    execute(c: ReviewCommand) {
        return this.http.post<ReviewCase>(this.base + (c.id ? '/' + c.id + '/' + c.action : ''), c.body, {
            headers: { 'Idempotency-Key': c.key },
        });
    }
}

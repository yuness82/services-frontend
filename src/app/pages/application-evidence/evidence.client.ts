import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment';
export type EvidenceView = 'applicant' | 'guarantor' | 'administrator';
export interface EvidenceCommand {
    applicationId: string;
    itemId?: string;
    action: string;
    view: EvidenceView;
    key: string;
    body: Record<string, string>;
    file?: File;
}
@Injectable({ providedIn: 'root' })
export class EvidenceClient {
    private base = environment.apiUrl.replace(/\/$/, '') + '/application-evidence';
    constructor(private http: HttpClient) {}
    list(id: string, view: EvidenceView) {
        return this.http.get<any>(`${this.base}/${id}`, { params: { view } });
    }
    execute(c: EvidenceCommand) {
        const headers = new HttpHeaders({ 'Idempotency-Key': c.key });
        if (c.action === 'upload') {
            const body = new FormData();
            for (const [k, v] of Object.entries(c.body)) body.append(k, v);
            body.append('file', c.file!, c.file!.name);
            return this.http.post<any>(`${this.base}/${c.applicationId}/documents`, body, {
                params: { view: c.view },
                headers,
            });
        }
        if (c.action === 'inquiries')
            return this.http.post<any>(`${this.base}/${c.applicationId}/inquiries`, c.body, {
                params: { view: c.view },
                headers,
            });
        return this.http.post<any>(`${this.base}/${c.applicationId}/${c.itemId}/${c.action}`, c.body, {
            params: { view: c.view },
            headers,
        });
    }
    inquiries(id: string, view: EvidenceView) {
        return this.http.get<any>(`${this.base}/${id}/inquiry-checklist`, { params: { view } });
    }
    history(id: string, item: string, view: EvidenceView) {
        return this.http.get<any[]>(`${this.base}/${id}/${item}/history`, { params: { view } });
    }
    recover(id: string, key: string, view: EvidenceView) {
        return this.http.get<any>(`${this.base}/${id}/operations/${key}`, { params: { view } });
    }
    download(id: string, item: string, version: string, view: EvidenceView) {
        return this.http.get(`${this.base}/${id}/${item}/files/${version}`, { params: { view }, responseType: 'blob' });
    }
}

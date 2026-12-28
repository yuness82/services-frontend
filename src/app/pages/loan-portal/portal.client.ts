import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PortalClient {
    private readonly base = `${environment.apiUrl.replace(/\/$/, '')}/loan-portal`;

    constructor(private readonly http: HttpClient) {}

    dashboard(): Observable<any> {
        return this.http.get(`${this.base}/dashboard`);
    }

    scoringDetail(resultId: string): Observable<any> {
        return this.http.get(`${this.base}/scoring/${resultId}`);
    }

    markNotificationRead(key: string): Observable<any> {
        return this.http.post(`${this.base}/notifications/${encodeURIComponent(key)}/read`, {});
    }

    markAllNotificationsRead(keys: string[]): Observable<any> {
        return this.http.post(`${this.base}/notifications/read-all`, { keys });
    }

    simulate(body: { principal: number; annualRate: number; months: number; method?: string }): Observable<any> {
        return this.http.post(`${this.base}/simulate`, body);
    }

    calculateCapacity(body: { monthlySalary: number; existingMonthlyInstallments?: number; months?: number; annualRate?: number }): Observable<any> {
        return this.http.post(`${this.base}/capacity`, body);
    }

    compare(body: { loanTypeIds: string[]; principal: number; months: number }): Observable<any[]> {
        return this.http.post<any[]>(`${this.base}/compare`, body);
    }

    createCertificate(body: { requestType: string; loanRef?: string; notes?: string }): Observable<any> {
        return this.http.post(`${this.base}/certificates`, body);
    }

    submitFeedback(body: { category: string; rating: number; loanRef?: string; comment: string }): Observable<any> {
        return this.http.post(`${this.base}/feedback`, body);
    }
}

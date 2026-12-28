import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ManagementDashboardFilter {
    dateFrom?: string;
    dateTo?: string;
    loanTypeId?: string;
    periodId?: string;
    status?: string;
    organId?: string;
}

@Injectable({ providedIn: 'root' })
export class ManagementDashboardClient {
    private readonly baseUrl = `${environment.apiUrl.replace(/\/$/, '')}/loan-management-dashboard`;

    constructor(private readonly http: HttpClient) {}

    getOverview(filter: ManagementDashboardFilter = {}): Observable<any> {
        let params = new HttpParams();
        if (filter.dateFrom) params = params.set('dateFrom', filter.dateFrom);
        if (filter.dateTo) params = params.set('dateTo', filter.dateTo);
        if (filter.loanTypeId) params = params.set('loanTypeId', filter.loanTypeId);
        if (filter.periodId) params = params.set('periodId', filter.periodId);
        if (filter.status) params = params.set('status', filter.status);
        if (filter.organId) params = params.set('organId', filter.organId);
        return this.http.get(`${this.baseUrl}/overview`, { params });
    }
}

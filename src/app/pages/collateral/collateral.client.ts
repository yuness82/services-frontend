import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment';
export type CollateralView = 'applicant' | 'administrator';
export type ReferenceKind = 'notary' | 'organization' | 'appraiser' | 'tariff-type' | 'tariff' | 'reason';
export interface ExactAmount {
    value: string;
    unit: string;
}
export interface DocumentReference {
    itemId: string;
    versionId: string;
    purpose: 'DEED' | 'VALUATION' | 'MORTGAGE';
}
export interface PropertyData {
    deedNumber: string;
    deedKind: 'ORIGINAL' | 'SUPPORTING';
    provinceRef: string;
    cityRef: string;
    sellerReference: string;
    ownerReference: string;
    documents: DocumentReference[];
}
export interface PropertyRecord {
    id: string;
    revision: string;
    applicationId: string;
    data: PropertyData;
    state: string;
    modifiedAt: string;
}
export interface CollateralDetail {
    property: PropertyRecord;
    valuations: any[];
    preparations: any[];
}
export interface Readiness {
    checks: { id: string; requirement: string; result: string; reason: string }[];
    technicalState: string;
    legalCompletion: string;
    valuationId: string | null;
}
export interface ReferenceRecord {
    id: string;
    revision: string;
    kind: ReferenceKind;
    data: any;
    regionRef: string;
}
export interface CollateralCommand {
    path: string;
    view: CollateralView;
    key: string;
    body: unknown;
}
@Injectable({ providedIn: 'root' })
export class CollateralClient {
    constructor(private http: HttpClient) {}
    private base = environment.apiUrl.replace(/\/$/, '');
    private url(path: string) {
        return this.base + '/' + path;
    }
    list(id: string, view: CollateralView) {
        return this.http.get<{ applicationRevision: string; items: PropertyRecord[] }>(
            this.url('application-collateral/' + id),
            { params: { view } },
        );
    }
    detail(app: string, id: string, view: CollateralView) {
        return this.http.get<CollateralDetail>(this.url('application-collateral/' + app + '/' + id), {
            params: { view },
        });
    }
    readiness(app: string, id: string, view: CollateralView) {
        return this.http.get<Readiness>(this.url('application-collateral/' + app + '/' + id + '/readiness'), {
            params: { view },
        });
    }
    history(app: string, id: string, view: CollateralView) {
        return this.http.get<any[]>(this.url('application-collateral/' + app + '/' + id + '/history'), {
            params: { view },
        });
    }
    catalogs(kind: ReferenceKind, offset = 0) {
        return this.http.get<{ items: ReferenceRecord[]; hasMore: boolean; codePolicy: string }>(
            this.url('collateral-catalogs/' + kind),
            { params: { offset: String(offset) } },
        );
    }
    catalogHistory(kind: ReferenceKind, id: string) {
        return this.http.get<any[]>(this.url('collateral-catalogs/' + kind + '/' + id + '/history'));
    }
    recoverCatalog(kind: ReferenceKind, key: string) {
        return this.http.get<any>(this.url('collateral-catalogs/' + kind + '/operations/' + key));
    }
    execute(c: CollateralCommand) {
        return this.http.post<any>(this.url(c.path), c.body, {
            params: { view: c.view },
            headers: new HttpHeaders({ 'Idempotency-Key': c.key }),
        });
    }
    recover(app: string, key: string, view: CollateralView) {
        return this.http.get<any>(this.url('application-collateral/' + app + '/operations/' + key), {
            params: { view },
        });
    }
}

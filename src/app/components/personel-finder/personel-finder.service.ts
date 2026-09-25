import { ApiClientService } from '@/@services/api-client.service';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class PersonalFinderService {
    constructor(private service: ApiClientService) {}

    getPersonalData(personalType: number, personalNo: string, nationalNo: string, backend): Observable<any> {
        //یعنی کادر #1
        //یعنی وظیفه #2
        const vazifeOrPayvar = personalType === 1 ? personalNo : nationalNo;
        const apiUrl = 'personel-finder/' + personalType.toString() + '/' + vazifeOrPayvar;
        const baseUrl = backend ? environment[backend] : environment.oauthApiUrl;

        return this.service.get(apiUrl, null, baseUrl);
    }

    getBaseItem(baseItemId: string | number): Observable<any> {
        return this.service.get(`base-item-management/${baseItemId}`);
    }

    postPersonelFinder(backend, pagination, sort, payload): Observable<any> {
        const additionalHeaders = {
            Page: pagination.page,
            Limit: pagination.limit,
            Sort: sort,
        };
        return this.service.post('personel-finder', payload, additionalHeaders, backend);
    }
}

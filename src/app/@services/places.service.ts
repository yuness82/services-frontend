import { Injectable } from '@angular/core';
import { ApiClientService } from './api-client.service';
import { Observable } from 'rxjs';
import queryBuilderHelper from '@/@helpers/QueryParamsBuilder.helper';

@Injectable({
    providedIn: 'root',
})
export default class PlacesService {
    constructor(private apiService: ApiClientService) {}

    getParentsByChildId(childId): Observable<any> {
        return this.apiService.get(
            'geographical-place/get-parents-by-child-id/' + childId
        );
    }

    getFirstLevel(): Observable<any> {
        return this.apiService.get('geographical-place/get-root');
    }

    getGeographicalPlaceChildrenByParentId(parentId, filterValue?): Observable<any>  {
        let apiUrl = '';
        apiUrl += 'geographical-place/get-children-by-parentId/' + parentId;
        if (filterValue) {
            apiUrl += queryBuilderHelper({
                title: filterValue
            })
        }

        return this.apiService.get(apiUrl)
    }

    
    getGeographicalPlaceSearchByTitle(filterValue): Observable<any>  {
        let apiUrl = "";
        apiUrl += 'geographical-place/search-by-title';
        if (filterValue) {
            apiUrl += queryBuilderHelper({
                title: filterValue
            })
        }

        return this.apiService.get(apiUrl)

    }

    getGeographicalPlaceParentsByChildId(childId): Observable<any>  {
        let apiUrl = '';
        apiUrl += 'geographical-place/get-parents-by-child-id/'+ String(childId)

        return this.apiService.get(apiUrl)
    }
}

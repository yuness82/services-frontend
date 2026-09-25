import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, map } from "rxjs";
import { environment } from "../../../environments/environment";
import { ObjectToQueryString } from "../../@helpers/StringToObject.helper";
import { GetUserVirtualByOrganIdAndPermissions, GetVirtualOrganResponse } from "../../@interfaces/Organ.interface";


@Injectable({
    providedIn: "root",
})
export class UserService {
    protected endpointUrl: string = `${environment.oauthApiUrl}user/`
    constructor(
        private httpClient: HttpClient
    ) {
    }
    getVirtualOrgan(params?: Partial<GetUserVirtualByOrganIdAndPermissions>): Observable<GetVirtualOrganResponse> {
        return this.httpClient.get(this.endpointUrl + `virtual/organ${ObjectToQueryString(params)}`).pipe(
            map((item: any) => item.data),
        )
    }
    getVirtualByOrganIdAndPermissions({ id, permissionFilter, ...params }: GetUserVirtualByOrganIdAndPermissions): Observable<GetVirtualOrganResponse> {
        return this.httpClient.get(this.endpointUrl + `virtual/organ/${id}/${permissionFilter}${ObjectToQueryString(params)}`).pipe(
            map((item: any) => item.data),
        )
    }
    postVirtualOrgan(params?: object): Observable<GetVirtualOrganResponse> {
        return this.httpClient.post(this.endpointUrl + `virtual/organ`, params).pipe(
            map((item: any) => item.data),
        )
    }
    getUserVirtualByOrganId(organId: string): Observable<GetVirtualOrganResponse> {
        return this.httpClient.get(this.endpointUrl + `virtual/byOrganId/${organId}`).pipe(
            map((item: any) => item.data),
        )
    }
}

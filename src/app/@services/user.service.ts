import { ObjectToQueryString } from "@/@helpers/StringToObject.helper";
import { GetUserVirtualByOrganIdAndPermissions, GetVirtualOrganResponse } from "@/@interfaces/Organ.interface";
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, map } from "rxjs";
import { environment } from "src/environments/environment";



@Injectable({
    providedIn: "root",
})
export class UserService {
    protected endpointUrl: string = `${environment.oauthApiUrl}organ`
    constructor(
        private httpClient: HttpClient
    ) {
    }
    getVirtualOrgan(params?: Partial<GetUserVirtualByOrganIdAndPermissions>): Observable<GetVirtualOrganResponse> {
        return this.httpClient.get(this.endpointUrl + `${ObjectToQueryString(params)}`).pipe(
            map((item: any) => item.data),
        )
    }
    getVirtualByOrganIdAndPermissions({ id, permissionFilter, ...params }: GetUserVirtualByOrganIdAndPermissions): Observable<GetVirtualOrganResponse> {
        return this.httpClient.get(this.endpointUrl + `/${id}/${permissionFilter}${ObjectToQueryString(params)}`).pipe(
            map((item: any) => item.data),
        )
    }
    postVirtualOrgan( permissionFilter, params?: object): Observable<GetVirtualOrganResponse> {
        return this.httpClient.post(this.endpointUrl + `organ/permission/${permissionFilter}$` , params).pipe(
            map((item: any) => item.data),
        )
    }
    getUserVirtualByOrganId(organId: string): Observable<GetVirtualOrganResponse> {
        return this.httpClient.get(this.endpointUrl + `/${organId}`).pipe(
            map((item: any) => item.data),
        )
    }
    getOrganPosts(organId: number | string): Observable<any[]> {
        return this.httpClient.get(this.endpointUrl + `/${organId}/posts`).pipe(
            map((item: any) => Array.isArray(item) ? item : (item?.data ?? [])),
        )
    }
}

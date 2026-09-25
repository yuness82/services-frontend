import { Injectable } from "@angular/core";
import { Observable, Subject, Subscription, throwError } from "rxjs";
import { catchError, filter, takeUntil } from "rxjs/operators";
import { ApiClientService } from "../../@services/api-client.service";
import { GetBaseinfoFilterDataModel, GetBaseIteminfoFilterDataModel, PostNewBaseItemDataModel } from "./basic-info.data-model";
import { BaseInfoModel } from "../../@models/base-info.model";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { environment } from "../../../environments/environment";
import { ObjectToQueryString } from "@/@helpers/StringToObject.helper";


@Injectable({providedIn: "root"})
export class BaseInfoService {
    protected endpointUrl: string = `${environment.apiUrl}base-info/`

    constructor(
        private httpClient: HttpClient,
        private apiClient : ApiClientService
    ) {
    }

    // Base Table API Calls
    getBaseInfoList (filters : GetBaseinfoFilterDataModel, cancelToken : Subject<void>) : Observable<unknown> {
        let queryParams : string = ''        

        if (filters.limit) queryParams+=`limit=${filters.limit}&`
        if (filters.page) queryParams+=`page=${filters.page}&`
        if (filters.search) queryParams += `search=${filters.search}`
        
        return this.apiClient
            .get('base-info/get-all', {
                search: btoa(encodeURI(JSON.stringify(filters.search || null)))
            })
                .pipe(takeUntil(cancelToken)) // this pipe is used for Canceling the requests
    }
    getAll (filters : any) : Observable<unknown> {        
        return this.apiClient
            .get(`base-info/get-all${ObjectToQueryString(filters)}`)
    }

    getBaseInfoDetail (id: number | string, systemId: number | string) : Observable<unknown> {
        return this.apiClient
            .get(`base-info/get-item-baseinfo/${id}`)
    }

    postBaseNewInfo (data : any) : Observable<unknown> {
        return this.apiClient
            .post('base-info', data)
    }

    patchBaseInfo(id : number | string, data : any) : Observable<unknown> {
        return this.apiClient
            .patch(`base-info/${id}`, data)
    }

    deleteBaseInfo(id: number | string) : Observable<unknown> {
        return this.apiClient
            .delete(`base-info/${id}`) 
    }


    // Base Item API Calls
    getBaseInfoItem(filters: GetBaseIteminfoFilterDataModel, cancelToken: Subject<void>): Observable<unknown> {
        let queryParams : string = ''
        
        if (filters.limit) queryParams+=`limit=${filters.limit}&`
        if (filters.page) queryParams+=`page=${filters.page}&`

        return this.apiClient
            .get('base-info-item?' + queryParams)
                .pipe(takeUntil(cancelToken))
    }

    getBaseItemDetails(id : number | string, cancelToken: Subject<void>) : Observable<unknown> {
        return this.apiClient
            .get(`base-info-item/get/${id}`)
                .pipe(takeUntil(cancelToken))
    }

    postBaseItem(data : PostNewBaseItemDataModel) : Observable<unknown> {
        return this.apiClient
            .post('base-info-item', data)
    }

    patchBaseItem(id: number | string , data: PostNewBaseItemDataModel) : Observable<unknown> {
        return this.apiClient
            .patch(`base-info-item/${id}`, data)
    }

    deleteBaseItem(id: number | string) : Observable<unknown>{
        return this.apiClient
            .delete(`base-info-item/${id}`)
    }
    getAllBaseInfoWithPagination({filter, ...params }): Observable<Partial<{total:number,data:BaseInfoModel[]}>> {
        return this.httpClient.get(this.endpointUrl + `get-all/`, {params:{...filter,...params}}).pipe(
            catchError((error: HttpErrorResponse) => throwError(() => error))
        )
    }
}
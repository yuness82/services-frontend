import { ObjectToQueryString } from '@/@helpers/StringToObject.helper';
import { BaseItemModel } from "@/@models/base-item.model";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, catchError, map, throwError } from "rxjs";
import { environment } from "src/environments/environment";



@Injectable({
    providedIn: "root",
})
export class BaseInfoItemService {
    protected endpointUrl: string = `${environment.apiUrl}base-info-item/`

    constructor(
        private httpClient: HttpClient
    ) {
    }
    getAllBaseItemByBaseInfoId(baseInfoId: number): Observable<Partial<BaseItemModel[]>> {
        return this.httpClient.get(this.endpointUrl + `get-all/${baseInfoId}`, { params: { limit: '0' } }).pipe(
            map((res: any) => res.data.filter(item => item.isActive)),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        )
    }

    getBaseItemById(id: number): Observable<any> {
         return this.httpClient.get(this.endpointUrl + `get/${id}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error)
            })
        )
    }

    getMultipleByBaseInfoId(baseInfoIds: any): Observable<Partial<BaseItemModel[]>> {
        return this.httpClient.get(this.endpointUrl + `get-custom/${ObjectToQueryString(baseInfoIds)}`, { params: { limit: '0' } }).pipe(
            map((res: any) => res.data.filter(item => item.isActive)),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        )
    }

    getAllBaseItem({ baseInfoId, filter, ...params }): Observable<Partial<{ total: number, data: BaseItemModel[] }>> {
        return this.httpClient.get(this.endpointUrl + `get-all/${baseInfoId}`, { params: { ...filter, ...params } }).pipe(
            catchError((error: HttpErrorResponse) => throwError(() => error))
        )
    }
    getCitationsBySystemProcessId(systemProcessId: number): Observable<Partial<BaseItemModel[]>> {
        return this.httpClient.get(this.endpointUrl + `get-citations/${systemProcessId}`).pipe(
            map((res: any) => res.filter(item => item.isActive)),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        )
    }
    // getAllBaseItemByBaseInfoId(baseInfoId: number): Observable<Partial<BaseItemModel[]>> {
    //     return this.httpClient.get(this.endpointUrl + `get-all/${baseInfoId}`, { params: { limit: '0' } }).pipe(
    //         map((res: any) => res.data.filter(item => item.isActive)),
    //         catchError((error: HttpErrorResponse) => throwError(() => error))
    //     )
    // }
    getAll(filters: any): Observable<unknown> {
        return this.httpClient
            .get(this.endpointUrl + `get-all/${filters.code}${ObjectToQueryString(filters)}`)
    }

    getAllSkill(id: string): Observable<Partial<BaseItemModel[]>> {
        return this.httpClient.get(this.endpointUrl + 'personnelSkill',).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }
    removeBaseItem(id: string): Observable<Partial<BaseItemModel>> {
        return this.httpClient.delete(this.endpointUrl + id,).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }


}

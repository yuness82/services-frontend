import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, catchError, map, tap, throwError } from "rxjs";
import { BaseInfoModel } from "../../@models/base-info.model";
import { environment } from "../../../environments/environment";
import { BaseItemModel } from "../../@models/base-item.model";
import { ObjectToQueryString } from "../../@helpers/StringToObject.helper";
import { GetGeographicalPlacesResponse } from "../../@interfaces/GeographicalPlaceInterface.interface";
import { MessageService } from "primeng/api";


@Injectable({
    providedIn: "root",
})
export class GeographicalPlaceService {
    protected endpointUrl: string = `${environment.apiUrl}geographical-place/`
    protected geographicalDistanceurl: string = `${environment.apiUrl}geographical-place-distance/`

    constructor(
        private httpClient: HttpClient,
        private messageService: MessageService

    ) {
    }
    getParentsByChildId(childId: number): Observable<GetGeographicalPlacesResponse> {
        return this.httpClient.get(this.endpointUrl + `get-parents-by-child-id/${childId}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        )
    }
    getSearchByTitle(params: { title: string,provinceId:number }): Observable<GetGeographicalPlacesResponse> {
        return this.httpClient.get(this.endpointUrl + `search-by-title${ObjectToQueryString(params)}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        )
    }
    getChildrenByParentId(parentId): Observable<GetGeographicalPlacesResponse> {
        return this.httpClient.get(this.endpointUrl + `get-children-by-parentId/${parentId}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        )
    }
    getAllProvince() {
        return this.httpClient.get(this.endpointUrl + `get-all-provinces?sortField=title&sortOrder=asc`).pipe(
            map((res: any) => res.data),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        )
    }
    getRoot(): Observable<GetGeographicalPlacesResponse> {
        return this.httpClient.get(this.endpointUrl + `get-root`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        )
    }
    getGeographicalDistancePlaceBySourceIdAndDestinationId({ sourceId,destinationId, ...params }): Observable<GetGeographicalPlacesResponse> {
        return this.httpClient.get(this.geographicalDistanceurl + `get-by-sourceId-destinationId`, {params:{sourceId,destinationId,...params}}).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        )
    }

    deleteGeographicalPlaceDistance(id:number): Observable<GetGeographicalPlacesResponse> {
        return this.httpClient.delete(this.geographicalDistanceurl + `${id}`).pipe(
            map((res: any) => res),
            tap(()=>{
                this.messageService.add({
                    key: "geographical-place-toast",
                    severity: 'error',
                    summary: 'تائید عملیات',
                    detail: 'رکورد موردنظر با موفقیت حذف گردید.',
                    life: 3000
                  });
            }),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        )
    }
    getGeographicalPlaceDistanceById(id:number): Observable<GetGeographicalPlacesResponse> {
        return this.httpClient.get(this.geographicalDistanceurl + `${id}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        )
    }
    updateGeographicalPlaceDistance(geoId:number,value){
        return this.httpClient.put(this.geographicalDistanceurl +`${geoId}`,value).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) =>
              throwError(() =>
              this.messageService.add({
                key: 'geographical-place-toast',
                severity: 'error',
                summary: 'عملیات ناموفق',
                detail: 'خطا در ویرایش اطلاعات!',
                life: 3000
              })
              )
            )
          );
    }
    createGeographicalPlaceDistance(value){
        return this.httpClient.post(this.geographicalDistanceurl,value).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) =>
              throwError(() =>
              this.messageService.add({
                key: 'geographical-place-toast',
                severity: 'error',
                summary: 'عملیات ناموفق',
                detail: 'خطا در ایجاد اطلاعات!',
                life: 3000
              })
              )
            )
          );
    }
}

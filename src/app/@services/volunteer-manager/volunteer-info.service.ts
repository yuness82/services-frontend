import { ObjectToQueryString } from '@/@helpers/StringToObject.helper';
import { PersonalInfoQueryResponse, PersonalInterface, PostPersonalInfoParams } from '@/@interfaces/PersonalInterface.interface';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root',
})
export class VolunteerInfoService {
    protected endpointUrl: string = `${environment.apiUrl}volunteer-info/`;
    constructor(private httpClient: HttpClient, private messageService: MessageService) {}

    getAllVolunteerInfo(params?): Observable<any> {
        return this.httpClient.get(this.endpointUrl + `get-all/${ObjectToQueryString(params)}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

    getDataById(volunteerInfoId: number): Observable<any> {
        return this.httpClient.get(`${this.endpointUrl}${volunteerInfoId}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }

    editVolunteerInfo(id, data): Observable<any> {
        return this.httpClient.put(this.endpointUrl + id, data).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

    newVolunteerInfo(data): Observable<any> {
        return this.httpClient.post(this.endpointUrl, data).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

    deleteVolunteerInfo(id: number): Observable<any> {
        return this.httpClient.delete(this.endpointUrl + `${id}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }
    getByTypeAndCode(
      params: any
    ): Observable<PersonalInfoQueryResponse> {
      return this.httpClient
        .get(`${this.endpointUrl}volunteer/info/${params}`)
        .pipe(map((item: any) => item.data));
    }
    postPersonal({
      page,
      limit,
      sort,
      ...params
    }: PostPersonalInfoParams): Observable<any> {
      return this.httpClient
        .post(this.endpointUrl, params, {
          headers: {
            Page: page.toString(),
            Limit: limit.toString(),
            Filter: btoa(encodeURI(JSON.stringify(params || null))),
            Sort: btoa(encodeURI(JSON.stringify(sort || null))),
          },
        })
        .pipe(
          map((item: any) => ({
            data: item.data,
            total: item?.data[0]?item?.data[0].CountRows:0,
          }))
        );
    }
  
    postVolunteer({
      page,
      limit,
      sort,
      ...params
    }: PostPersonalInfoParams): Observable<any> {
      return this.httpClient
        .post(`${this.endpointUrl}volunteer`, params, {
          headers: {
            Page: page.toString(),
            Limit: limit.toString(),
            Filter: btoa(encodeURI(JSON.stringify(params || null))),
            Sort: btoa(encodeURI(JSON.stringify(sort || null))),
          },
        })
        .pipe(
          map((item: any) => ({
            data: item.data.data,
            total: item?.data.total,
          }))
        );
    }
  
  
    getPersonalFinder(
      idFor: number,
      personelNo: any,
      nationalNo: any,
      backend: any
    ): Observable<any> {
      let BaseUrl = backend ? environment[backend] : environment.oauthApiUrl;
      let no = idFor == 1 ? personelNo : nationalNo;
      return this.httpClient.get(BaseUrl + "volunteer-info/" +  idFor +'/'+ no).pipe(
        map((res: any) => res),
        catchError((error: HttpErrorResponse) => throwError(() => error))
      );
    }

    fetchUserById(id: number): Observable<PersonalInterface> {
      return this.httpClient.get(this.endpointUrl + `${id}`).pipe(
          map((res: any) => res),
          catchError((error: HttpErrorResponse) => throwError(() => error))
      );
  }
}

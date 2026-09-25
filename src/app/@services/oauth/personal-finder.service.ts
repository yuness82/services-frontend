import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, catchError, map, throwError } from "rxjs";
import { environment } from "../../../environments/environment";
import { GetPersonalInfoByTypeAndCode, PersonalInfoQueryResponse, PostPersonalInfoParams } from "@/@interfaces/PersonalInterface.interface";
import { ObjectToQueryString } from "@/@helpers/StringToObject.helper";


@Injectable({
  providedIn: "root",
})
export class PersonalFinderService {
  protected endpointUrl: string = `${environment.oauthApiUrl}personel-finder/`;
  constructor(private httpClient: HttpClient) {}
  getByTypeAndCode(
    params: any
  ): Observable<any> {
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
          data: item.data,
          total: item?.data[0]?item?.data[0].CountRows:0,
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
    return this.httpClient.get(BaseUrl + "personel-finder/" +  idFor +'/'+ no).pipe(
      map((res: any) => res),
      catchError((error: HttpErrorResponse) => throwError(() => error))
    );
  }

}

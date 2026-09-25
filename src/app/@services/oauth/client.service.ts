import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, catchError, map, throwError } from "rxjs";
import { environment } from "../../../environments/environment";
import { GetSystemName } from "@/@interfaces/SystemDefault.interface";


@Injectable({
    providedIn: "root",
})
export class OauthClientService {
    Url: string = `${environment.apiUrl}oauth/client/`;
    constructor(
        private httpClient: HttpClient
    ) {
    }
    getOrganParent(): Observable<any[]> {
        return this.httpClient.get(this.Url + `organ/parent`).pipe(
            map((item: any) => item),
        )
    }
    getAllowedForce(): Observable<any[]> {
        return this.httpClient.get(this.Url + `getUserForceScope`).pipe(
            map((item: any) => item.data),
        )
    }
    getAllResource(systemId:number): Observable<any[]> {
        return this.httpClient.get(this.Url + `get-all-resource/${systemId}`).pipe(
            map((item: any) => item.data),
        )
    }
    getAllSystem(): Observable<GetSystemName> {
        return this.httpClient.get(this.Url + `getAllSystem`).pipe(
          map((res: any) => res.data),
          catchError((error: HttpErrorResponse) => {
            return throwError(() => error);
          })
        );
      }
    UpdateOrganTree(): Observable<any> {
        return this.httpClient.get(environment.oauthApiUrl + `user/virtual/organ/update`).pipe(
            map((item: any) => item.data),
        )
    }
}

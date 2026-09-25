import { ObjectToQueryString } from "@/@helpers/StringToObject.helper";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, catchError, map, throwError } from "rxjs";
import { environment } from "src/environments/environment";

@Injectable({
    providedIn: "root",
})
export class InvitationScheduleService {
    protected endpointUrl: string = `${environment.apiUrl}invitation-schedule/`;
    constructor(
        private httpClient: HttpClient) { }

    getAllInvitationSchedule(params?): Observable<any> {
        return this.httpClient.get(this.endpointUrl + `get-all${ObjectToQueryString(params)}`).pipe(
            map((res: any) => res
            ),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

    getInvitationScheduleById(id: number): Observable<any> {
        return this.httpClient.get(this.endpointUrl + 'get/' + id).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error)
            })
        )
    }

    updateInvitationSchedule(id:number, data): Observable<any> {
        return this.httpClient.put(this.endpointUrl + id, data).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

    addInvitationSchedule(data: any): Observable<any> {
        return this.httpClient.post(this.endpointUrl, data).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

    deleteInvitationSchedule(id:number): Observable<any> {
        return this.httpClient.delete(this.endpointUrl + id).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }
}
import { ObjectToQueryString } from "@/@helpers/StringToObject.helper";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, catchError, map, throwError } from "rxjs";
import { environment } from "src/environments/environment";

@Injectable({
    providedIn: "root",
})
export class ExamActiveService {
    protected endpointUrl: string = `${environment.apiUrl}exam-question/`;
    constructor(
        private httpClient: HttpClient) { }

    getAllActiveExamsQuestion(): Observable<any> {
        return this.httpClient.get(this.endpointUrl + `get-all`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }
    getExamQuestionById(id: number): Observable<any> {
        return this.httpClient.get(this.endpointUrl + id).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

}
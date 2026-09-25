import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, catchError, map, throwError } from "rxjs";
import { environment } from "src/environments/environment";
import { ObjectToQueryString } from "@/@helpers/StringToObject.helper";
import { IexamCreate } from "@/@models/exam-question";
@Injectable({
    providedIn: "root",
})
export class ExamQuestionService {
    protected endpointUrl: string = `${environment.apiUrl}exam-question/`;
    constructor(
        private httpClient: HttpClient) { }

    getAllExamsQuestion(params?): Observable<any> {
        console.log(params);
        
        return this.httpClient.get(this.endpointUrl + `get-all/${ObjectToQueryString(params)}`).pipe(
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

    createExamQuestion(body:IexamCreate): Observable<any> {
        return this.httpClient.post(this.endpointUrl , body).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
      }
      deleteExamQuestion(id: number): Observable<any> {
        return this.httpClient.delete(this.endpointUrl+ `${id}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        )
      }

      updateExamQuestion(id, data): Observable<any> {
        return this.httpClient.put(this.endpointUrl + id, data).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
      }

}
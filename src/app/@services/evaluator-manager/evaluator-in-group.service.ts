import { ObjectToQueryString } from "@/@helpers/StringToObject.helper";
import { IEvaluatorInGroup } from "@/@interfaces/business-interfaces/evaluator-in-group";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { MessageService } from "primeng/api";
import { Observable, catchError, map, tap, throwError } from "rxjs";
import { environment } from "src/environments/environment";

@Injectable({
    providedIn: "root",
})
export class EvaluatorInGroupService {
    protected endpointUrl: string = `${environment.apiUrl}evaluators-in-group/`;
    constructor(
        private httpClient: HttpClient,
        private messageService: MessageService

        ) { }

    getAllEvaluatorInGroup(params?): Observable<any> {
        return this.httpClient.get(this.endpointUrl + `get-all/${ObjectToQueryString(params)}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

    getDataById(evaluatorInGroupId: number): Observable<any> {
      
      return this.httpClient.get(`${this.endpointUrl}${evaluatorInGroupId}`).pipe(
        map((res: any) => res),
        catchError((error: HttpErrorResponse) => throwError(() => error))
      );
    }

    editEvaluatorInGroup(id, data): Observable<any> {
      return this.httpClient.put(this.endpointUrl + id, data).pipe(
          map((res: any) => res),
          catchError((error: HttpErrorResponse) => {
              return throwError(() => error);
          })
      );
  }

    newEvaluatorInGroup(data: IEvaluatorInGroup): Observable<any> {
      return this.httpClient.post(this.endpointUrl, data).pipe(
          map((res: any) => res),
          catchError((error: HttpErrorResponse) => {
              return throwError(() => error);
          })
      );
  }


    deleteEvaluatorInGroup(id: number): Observable<any> {
      return this.httpClient.delete(this.endpointUrl + `${id}`).pipe(
          map((res: any) => res),
          catchError((error: HttpErrorResponse) => throwError(() => error))
      )
    }
}
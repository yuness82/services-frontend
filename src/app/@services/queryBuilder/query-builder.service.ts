import { Injectable } from "@angular/core";
import { Observable, catchError, lastValueFrom, map, tap, throwError } from "rxjs";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { environment } from "../../../environments/environment";


import { QueryType } from "@/pages/query/queryType.enum";
import { MessageService } from "primeng/api";


@Injectable({
    providedIn: "root",
  })
export class QueryBuilderService {
    Url: string = `${environment.apiUrl}`;
    constructor(private httpClient: HttpClient,    private messageService: MessageService) {}
    getAllBySystemId(
        params:any = QueryType.systemId,
        funcErr: () => void
      ): Observable<any> {
        return this.httpClient
          .get(`${this.Url}subject/get-all-by-systemId/${params}`,{params:{limit:100}})
          .pipe(
            map((res:any)=>res.data),
            catchError((error: HttpErrorResponse) => {
              funcErr();
              return throwError(() => error);
            })
          );
      }
      getSubjectProperty(parameters:any): Observable<any> {
        return this.httpClient
          .get(`${this.Url}subject/get-subject-property`,{params:parameters})
          .pipe( map((res:any)=>res.data),
            catchError((error: HttpErrorResponse) => throwError(() => error)));
      }
      getAllBySubjectId(params): Observable<any> {
        return this.httpClient
          .get(`${this.Url}subject-property-type/get-all-by-subjectId/${params }`,{params:{limit:100}})
          .pipe( map((res:any)=>res.data),
            catchError((error: HttpErrorResponse) => throwError(() => error)));
      }
      getOperatorType(params): Observable<any> {
        const UrlNew:string = `${environment.apiUrl}`
        return this.httpClient
          .get(`${this.Url}operator-type/get-by-propertyTypeId/${params }`)
          .pipe( map((res:any)=>res.data
         ),
            catchError((error: HttpErrorResponse) => throwError(() => error)));
      }
      getQueryResult(body): Observable<any> {
        const UrlNew:string = `${environment.apiUrl}`
        return this.httpClient
          .post(`${this.Url}subject/get-subject-report-result/`, body  )
          .pipe( map((res:any)=>res),
          tap(() => {

            this.messageService.add({
                severity: "success",
                summary: "",
                detail: "گزارش گیری با موفقیت انجام شد .",
                life: 3000,
            });
        }),
            catchError((error: HttpErrorResponse) => throwError(() => error)));
      }


}

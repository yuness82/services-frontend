import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';
import { catchError, map, Observable, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { variablesDataValueModel } from '@/pages/formula-management/variables/variables.data-model';

@Injectable({
    providedIn: 'root',
})
export class VariableDetailsService {
    protected endpointUrl: string = `${environment.apiUrl}variable-details/`;

    constructor(private httpClient: HttpClient, private messageService: MessageService) { }

    getDefinition(id: number): Observable<any> {
        return this.httpClient.get(this.endpointUrl + `definition/${id}`);
    }
    replaceDefinition(id: number, body: { variableIds: number[]; expectedRevision: string }): Observable<any> {
        return this.httpClient.put(this.endpointUrl + `definition/${id}`, body);
    }

    getAllVariableDetails(params?): Observable<any> {
        return this.httpClient
            .get(this.endpointUrl + `get-all`, {
                params,
            })
            .pipe(
                map((res: any) => res.data),
                catchError((error: HttpErrorResponse) => throwError(() => error))
            );
    }

    getVariableDetailsById(id: number | string): Observable<any> {
        return this.httpClient.get(this.endpointUrl + `get/${id}`).pipe(
            map((res: any) => res.data),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error)
            })
        )
    }
    newVariableDetails(data: any): Observable<any> {
        return this.httpClient.post(this.endpointUrl, data).pipe(
            map((res: any) => res),
            tap((res) => {
                res;
                this.messageService.add({
                    severity: "success",
                    detail: " اطلاعات با موفقیت ثبت گردید",
                });
            }),
            catchError((error: HttpErrorResponse) =>
                throwError(() =>
                    this.messageService.add({
                        severity: "error",
                        detail: "خطا در ثبت اطلاعات",
                    })
                )
            )
        )
    }
    deleteVariableDetails(id: string){
        return this.httpClient.delete(this.endpointUrl + `${id}`).pipe(
            map((res: any) => res),
            tap(() => {
                this.messageService.add({
                    severity: "success ",
                    detail: "گزارش  با موفقیت  حذف گردید ",
                    life: 3000,
                });
            }),
            catchError((error: HttpErrorResponse) =>
                throwError(() =>
                    this.messageService.add({
                        severity: "error",
                        detail: "عملیات با خطا مواجه گردید",
                    })
                )
            )
        );
    }
}

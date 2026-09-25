import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';
import { catchError, map, Observable, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { variablesDataValueModel } from '@/pages/formula-management/variables/variables.data-model';
import { ObjectToQueryString } from '@/@helpers/StringToObject.helper';
import { VariableCategoryDataModel } from '@/pages/formula-management/formula/interfaces&models/formula-interface';

@Injectable({
    providedIn: 'root',
})
export class VariableCategoryService {
    protected endpointUrl: string = `${environment.apiUrl}variable-category/`;

    constructor(private httpClient: HttpClient,
        private messageService: MessageService) { }

    getAllVariableCategory(params?): Observable<any> {
        return this.httpClient
            .get(this.endpointUrl + `get-all`, {
                params,
            })
            .pipe(
                map((res: any) => res),
                catchError((error: HttpErrorResponse) => throwError(() => error))
            );
    }

    getAllByCategory(id: number): Observable<any> {
        return this.httpClient
            .get(this.endpointUrl + `get-category/${id}`, {
            })
            .pipe(
                map((res: any) => res.data),
                catchError((error: HttpErrorResponse) => throwError(() => error))
            );
    }

    getVariableCategoryById(id: number | string): Observable<any> {
        return this.httpClient.get(this.endpointUrl + `get/${id}`).pipe(
            map((res: any) => res.data),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error)
            })
        )
    }
    newVariableCategory(data: any): Observable<VariableCategoryDataModel> {
        return this.httpClient.post(this.endpointUrl, data).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error)
            })
        )
    }
    deleteVariableCategory(
        id: string
    ): Observable<VariableCategoryDataModel> {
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

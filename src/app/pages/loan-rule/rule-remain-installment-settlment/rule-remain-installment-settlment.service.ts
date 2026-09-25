import { ObjectToQueryString } from "@/@helpers/StringToObject.helper";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { MessageService } from "primeng/api";
import { Observable, catchError, map, tap, throwError } from "rxjs";
import { environment } from "src/environments/environment";

@Injectable({
    providedIn: "root",
})
export class RuleRemainInstallmentSettlmentService {
    protected endpointUrl: string = `${environment.apiUrl}rule-remain-installment-settlment/`;
    constructor(
        private httpClient: HttpClient,
        private messageService: MessageService) { }

    getAllRuleRemainInstallmentSettlment(params?): Observable<any> {
        return this.httpClient.get(this.endpointUrl + `get-all/${ObjectToQueryString(params)}`).pipe(
            map((res: any) => res
            ),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

    getRuleRemainInstallmentSettlmentId(id: number | string): Observable<any> {
        return this.httpClient.get(this.endpointUrl + `get/${id}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error)
            })
        )
    }

    editRuleRemainInstallmentSettlment(id, data): Observable<any> {
        return this.httpClient.put(this.endpointUrl + id, data).pipe(
            map((res: any) => res),
            tap((res) => {
                res;
                this.messageService.add({
                    severity: "success",
                    summary: "موفق",
                    detail: "اطلاعات مربوط به عدم پرداخت ویرایش گردید",
                });
            }),
            catchError((error: HttpErrorResponse) =>
                throwError(() =>
                    this.messageService.add({
                        severity: "error",
                        detail: "خطا در ویرایش اطلاعات",
                    })
                )
            )
        );
    }

    newRuleRemainInstallmentSettlment(data: any): Observable<any> {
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
        );
    }

    deleteRuleRemainInstallmentSettlment(id): Observable<any> {
        return this.httpClient.delete(this.endpointUrl + id).pipe(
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
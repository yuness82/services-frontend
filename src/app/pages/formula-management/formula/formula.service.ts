import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, catchError, map, tap, throwError } from "rxjs";
import { MessageService } from "primeng/api";


import { ObjectToQueryString } from "@/@helpers/StringToObject.helper";
import { environment } from "src/environments/environment";
import { GetAllFormulaResponse, FormulaBody, VariableCategoryDataModel, FormulaUpdate } from "./interfaces&models/formula-interface";
@Injectable({
  providedIn: "root",
})
export class FormulaService {
  protected endpointUrl: string = `${environment.apiUrl}formula/`;
  constructor(
    private httpClient: HttpClient,
    private messageService: MessageService
  ) {}
  getAllFormula({
    id,
    ...params
  }): Observable<GetAllFormulaResponse> {
    return this.httpClient
      .get(this.endpointUrl + `personal/${id}${ObjectToQueryString(params)}`)
      .pipe(
        map((res: any) => res),
        catchError((error: HttpErrorResponse) => throwError(() => error))
      );
  }
  deleteFormula(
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
  updateFormula(
    params: Partial<FormulaUpdate>
  ): Observable<GetAllFormulaResponse> {
    return this.httpClient.put(this.endpointUrl + params.id, params.body).pipe(
      map((res: any) => res),
      tap((res) => {
        res;
        this.messageService.add({
          severity: "success",
          summary: "موفق",
          detail: "اطلاعات مربوط به زبان ویرایش گردید",
        });
      }),
      catchError((error: HttpErrorResponse) =>
        throwError(() =>
          this.messageService.add({
            severity: "error",
            detail: "زبان مورد نظر قبلا برای این کاربر ثبت شده است",
          })
        )
      )
    );
  }
  createNewFormula(
    params: Partial<FormulaBody>
  ): Observable<GetAllFormulaResponse> {
    return this.httpClient.post(this.endpointUrl, params).pipe(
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
            detail: "زبان مورد نظر قبلا برای این کاربر ثبت شده است",
          })
        )
      )
    );
  }

  getUserFormula(
    id: string
  ): Observable<VariableCategoryDataModel> {
    return this.httpClient.get(this.endpointUrl + id).pipe(
      map((res: any) => res),
      catchError((error: HttpErrorResponse) => throwError(() => error))
    );
  }

}

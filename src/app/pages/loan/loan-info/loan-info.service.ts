import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, catchError, map, tap, throwError } from "rxjs";
import { MessageService } from "primeng/api";

import { ObjectToQueryString } from "@/@helpers/StringToObject.helper";
import { environment } from "src/environments/environment";
import { GetAllLoanInfoResponse, LoanInfoBody, LoanInfoInterface, LoanInfoUpdate } from "./interfaces&models/loan-info-interface";
@Injectable({
  providedIn: "root",
})
export class LoanInfoService {
  getLoanInfoById(id: number | string): Observable<any> {
    return this.httpClient.get(this.endpointUrl + `get/${id}`).pipe(
      map((res: any) => res),
      catchError((error: HttpErrorResponse) => {
        return throwError(() => error)
      })
    )
  }
  editLoanInfo(id, data): Observable<any> {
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
  newLoanInfo(data: any): Observable<any> {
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

  deleteLoanInfo(id): Observable<any> {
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
  protected endpointUrl: string = `${environment.apiUrl}loan-info/`;
  constructor(
    private httpClient: HttpClient,
    private messageService: MessageService
  ) { }
  getAllLoanInfo(params?): Observable<GetAllLoanInfoResponse> {
    // debugger
    return this.httpClient
      .get(this.endpointUrl + `get-all${ObjectToQueryString(params)}`)
      .pipe(
        map((res: any) => res),
        catchError((error: HttpErrorResponse) => throwError(() => error))
      );
  }



  // deleteLoanInfo(
  //   id: string
  // ): Observable<LoanInfoInterface> {
  //   return this.httpClient.delete(this.endpointUrl + `${id}`).pipe(
  //     map((res: any) => res),
  //     tap(() => {
  //       this.messageService.add({
  //         severity: "success ",
  //         detail: "گزارش  با موفقیت  حذف گردید ",
  //         life: 3000,
  //       });
  //     }),
  //     catchError((error: HttpErrorResponse) =>
  //       throwError(() =>
  //         this.messageService.add({
  //           severity: "error",
  //           detail: "عملیات با خطا مواجه گردید",
  //         })
  //       )
  //     )
  //   );
  // }
  updateLoanInfo(
    params: Partial<LoanInfoUpdate>
  ): Observable<GetAllLoanInfoResponse> {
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
  createNewLoanInfo(
    params: Partial<LoanInfoBody>
  ): Observable<GetAllLoanInfoResponse> {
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

  getUserLanguage(
    id: string
  ): Observable<LoanInfoInterface> {
    return this.httpClient.get(this.endpointUrl + id).pipe(
      map((res: any) => res),
      catchError((error: HttpErrorResponse) => throwError(() => error))
    );
  }


}

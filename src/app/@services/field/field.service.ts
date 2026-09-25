import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, catchError, map, throwError } from "rxjs";
import { environment } from "../../../environments/environment";
import { ObjectToQueryString } from "@/@helpers/StringToObject.helper";

@Injectable({
  providedIn: "root",
})
export class FieldService {
  fieldUrl: string = `${environment.apiUrl}field/`;
  constructor(private httpClient: HttpClient) { }

  getAll(params?): Observable<any> {
    return this.httpClient.get(this.fieldUrl + `get-all/${ObjectToQueryString(params)}`).pipe(
        map((res: any) => res),
        catchError((error: HttpErrorResponse) => {
            return throwError(() => error);
        })
    );
}
deleteField(id: number): Observable<any> {
  return this.httpClient.delete(this.fieldUrl + `${id}`).pipe(
      map((res: any) => res),
      catchError((error: HttpErrorResponse) => throwError(() => error))
  )
}
getDataById(fieldId: number): Observable<any> {

  return this.httpClient.get(`${this.fieldUrl}${fieldId}`).pipe(
      map((res: any) => res),
      catchError((error: HttpErrorResponse) => throwError(() => error))
  );
}

updateField(id, data): Observable<any> {
  return this.httpClient.put(this.fieldUrl + id, data).pipe(
      map((res: any) => res),
      catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
      })
  );
}

createField(data): Observable<any> {
  return this.httpClient.post(this.fieldUrl, data).pipe(
      map((res: any) => res),
      catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
      })
  );
}

}
import { ObjectToQueryString } from "@/@helpers/StringToObject.helper";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, catchError, map, throwError } from "rxjs";
import { environment } from "../../../environments/environment";

@Injectable({
  providedIn: "root",
})
export class DossierService {
  dossierUrl: string = `${environment.apiUrl}dossier/`;
  constructor(private httpClient: HttpClient) { }

  getAll(params?): Observable<any> {
    return this.httpClient.get(this.dossierUrl + `get-all/${ObjectToQueryString(params)}`).pipe(
        map((res: any) => res),
        catchError((error: HttpErrorResponse) => {
            return throwError(() => error);
        })
    );
}
createDossier(body): Observable<any> {
  return this.httpClient.post(this.dossierUrl, body).pipe(
      map((res: any) => res),
      catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
      })
  );
}
getDosseirId(id): Observable<any> {
  return this.httpClient.get(this.dossierUrl + `${id}`).pipe(
      map((res: any) => res),
      catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
      })
  );
}
deleteDossierById(id: number): Observable<any> {
  return this.httpClient.delete(this.dossierUrl+ `${id}`).pipe(
      map((res: any) => res),
      catchError((error: HttpErrorResponse) => throwError(() => error))
  )
}
updateDossier(id, body): Observable<any> { 
  return this.httpClient.put(this.dossierUrl + id, body).pipe(
      map((res: any) => res),
      catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
      })
  );
}
}
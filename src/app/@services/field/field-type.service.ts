import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root',
})
export class FieldTypeService {
    protected endpointUrl: string = `${environment.apiUrl}dossier-type/`;
    constructor(private httpClient: HttpClient) {}

    getAllDossierType(params?): Observable<any> {
        return this.httpClient.get(this.endpointUrl + 'get-all/', {params}).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

    getDataById(dossierTypeId: string): Observable<any> {
      
        return this.httpClient.get(`${this.endpointUrl}${dossierTypeId}`).pipe(
          map((res: any) => res),
          catchError((error: HttpErrorResponse) => throwError(() => error))
        );
      }

    editDossierType(id, data): Observable<any> {
        return this.httpClient.put(this.endpointUrl + id, data).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

    newDossierType(data): Observable<any> {
        return this.httpClient.post(this.endpointUrl, data).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

    deleteDossierType(id): Observable<any> {
        return this.httpClient.delete(this.endpointUrl + `${id}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }
}

import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';
import { catchError, map, Observable, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root',
})
export class EmployeeService {
    protected endpointUrl: string = `${environment.apiUrl}applicant/`;

    constructor(private httpClient: HttpClient, private messageService: MessageService) {}
    createEmployee(body): Observable<any> {
        return this.httpClient.put(this.endpointUrl+ `upsert/`, body).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    } 
    getAllApplicant(personId): Observable<any> {      
        return this.httpClient
            .get(this.endpointUrl + `get-all/` + personId)
            .pipe(
                map((res: any) => res),
                catchError((error: HttpErrorResponse) => throwError(() => error))
            );
    }
    getAllList(): Observable<any> {      
        return this.httpClient
            .get(this.endpointUrl + `get-all` )
            .pipe(
                map((res: any) => res),
                catchError((error: HttpErrorResponse) => throwError(() => error))
            );
    }  
      getAllMilitaryStatus(params?): Observable<any> {      
        return this.httpClient
            .get(this.endpointUrl + `get-all/${params}`)
            .pipe(
                map((res: any) => res),
                catchError((error: HttpErrorResponse) => throwError(() => error))
            );
    }
    updateMilitaryStatus(id, data?): Observable<any> {      
        return this.httpClient.patch(this.endpointUrl + id, data).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

   

        
}

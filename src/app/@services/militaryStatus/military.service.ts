import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';
import { catchError, map, Observable, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root',
})
export class MilitaryService {
    protected endpointUrl: string = `${environment.apiUrl}military-status/`;

    constructor(private httpClient: HttpClient, private messageService: MessageService) {}
    createMilitaryStatus(body:any): Observable<any> {
        return this.httpClient.post(this.endpointUrl, body).pipe(
            map((res: any) => res),
            tap(() => {
                this.messageService.add({
                    severity: 'success',
                    summary: 'عملیات موفق!',
                    detail: 'اطلاعات پرسنل با موفقیت ثبت گردید.',
                    life: 3000,
                });
            }),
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
    
    deleteDutyInformationById(id: string): Observable<any> {
        return this.httpClient.delete(this.endpointUrl + `${id}`);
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

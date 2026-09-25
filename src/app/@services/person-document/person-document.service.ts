import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';
import { catchError, map, Observable, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root',
})
export class PersonDocumentService {
    protected endpointUrl: string = `${environment.apiUrl}document/`;

    constructor(private httpClient: HttpClient, private messageService: MessageService) {}
    createPersonDocument(body:any): Observable<any> {
        console.log(body);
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
    fetchPersonelPropertyById(id: number): Observable<any> {
        return this.httpClient.get(this.endpointUrl + `get/${id}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }
    updatePersonProperty(body:any,id): Observable<any> {
        return this.httpClient.patch(this.endpointUrl+ `${id}`, body).pipe(
            map((res: any) => res),
            tap(() => {
                this.messageService.add({
                    severity: 'success',
                    summary: 'عملیات بروز رسانی موفق!',
                    detail: 'اطلاعات پرسنل با موفقیت ویرایش گردید.',
                    life: 3000,
                });
            }),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }
    getAllPersonDocument(params?): Observable<any> {
        return this.httpClient
            .get(this.endpointUrl + `get-all/${params}`)
            .pipe(
                map((res: any) => res),
                catchError((error: HttpErrorResponse) => throwError(() => error))
            );
    }
    deleteProperty(id): Observable<any> {
        return this.httpClient.delete(this.endpointUrl + `${id}`).pipe(
            map((res: any) => res),
            tap(() => {
                this.messageService.add({
                    severity: 'success',
                    summary: 'عملیات حذف با موفقیت انجام شد!',
                    detail: '',
                    life: 3000,
                });
            }),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }

 
}

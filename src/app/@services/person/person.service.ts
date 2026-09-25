import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';
import { catchError, map, Observable, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root',
})
export class PersonService {
    protected endpointUrl: string = `${environment.apiUrl}person/`;
    protected endpointUrl2: string = `${environment.apiUrl}education/`;
    constructor(private httpClient: HttpClient, private messageService: MessageService) {}
    createPerson(body:any): Observable<any> {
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
    updatePerson(body:any,id): Observable<any> {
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
    getAllPersonalInfo(params?): Observable<any> {
        return this.httpClient
            .get(this.endpointUrl + `get-all`, {
                params,
            })
            .pipe(
                map((res: any) => res),
                catchError((error: HttpErrorResponse) => throwError(() => error))
            );
    }
    createEducation(body:any){
        return this.httpClient.post(this.endpointUrl2, body).pipe(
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
    getAllEducation(params?): Observable<any> {
        return this.httpClient
            .get(this.endpointUrl2 + `get-all/${params.personId}`)
            .pipe(
                map((res: any) => res),
                catchError((error: HttpErrorResponse) => throwError(() => error))
            );
    }
    deleteEducationById(id: string): Observable<any> {
        return this.httpClient.delete(this.endpointUrl2 + `${id}`);
    }
    // getAllEducation(payload): Observable<any> {
    //     return this.httpClient.get(this.endpointUrl2 + `get-all` ,{payload}).pipe(
    //         map((res: any) => res),
    //         tap(() => {
    //             // this.messageService.add({
    //             //     severity: 'success',
    //             //     summary: 'عملیات موفق!',
    //             //     detail: 'اطلاعات پرسنل با موفقیت ثبت گردید.',
    //             //     life: 3000,
    //             // });
    //         }),
    //         catchError((error: HttpErrorResponse) => throwError(() => error))
    //     );
    // }
  
    // getByCourseId(id, params): Observable<{ total: number; data: PersonalInterface[] }> {
    //     return this.httpClient.get(this.endpointUrl + `get-by-courseId/${id}${ObjectToQueryString(params)}`).pipe(
    //         map((res: any) => res),
    //         catchError((error: HttpErrorResponse) => throwError(() => error))
    //     );
    // }
    // getPersonSummaryReport(data: { personnelId: string }): Observable<PersonalInterface> {
    //     return this.httpClient.get(this.endpointUrl + `get-personal-summary-report/${data.personnelId}`).pipe(
    //         map((res: any) => res),
    //         catchError((error: HttpErrorResponse) => throwError(() => error))
    //     );
    // }
    // getAllLearning(params: GetAllLearningParams): Observable<GetAllPersonalResponse> {
    //     return this.httpClient
    //         .get(this.endpointUrl + `get-all-learning`, {
    //             params,
    //         })
    //         .pipe(
    //             map((res: any) => res),
    //             catchError((error: HttpErrorResponse) => throwError(() => error))
    //         );
    // }

    // fetchUserById(id: number): Observable<PersonalInterface> {
    //     return this.httpClient.get(this.endpointUrl + `${id}`).pipe(
    //         map((res: any) => res),
    //         catchError((error: HttpErrorResponse) => throwError(() => error))
    //     );
    // }
    getCurrentStepService(id: number): Observable<any> {
        return this.httpClient.get(this.endpointUrl + `get-current-step/${id}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }   
     fetchPersonelDetailById(id: number): Observable<any> {
        return this.httpClient.get(this.endpointUrl + `get/${id}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }
    updateEducationId(id, body): Observable<any> {
        return this.httpClient.patch(this.endpointUrl2 + `${id}`, body).pipe(
            map((res: any) => res),
            tap(() => {
                this.messageService.add({
                    severity: 'success',
                    summary: 'تائید عملیات',
                    detail: 'اطلاعات پرسنل با موفقیت ویرایش گردید.',
                    life: 3000,
                });
            }),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }
    // updatePersonal(personalId: string, body): Observable<PersonalInterface> {
    //     return this.httpClient.put(this.endpointUrl + personalId, body).pipe(
    //         map((res: any) => res),
    //         catchError((error: HttpErrorResponse) => throwError(() => error))
    //     );
    // }

    // createPersonal(body: PostPersonalParams): Observable<PersonalInterface> {
    //     return this.httpClient.post(this.endpointUrl, body).pipe(
    //         map((res: any) => res),
    //         tap(() => {
    //             this.messageService.add({
    //                 severity: 'success',
    //                 summary: 'عملیات موفق!',
    //                 detail: 'اطلاعات پرسنل با موفقیت ثبت گردید.',
    //                 life: 3000,
    //             });
    //         }),
    //         catchError((error: HttpErrorResponse) => throwError(() => error))
    //     );
    // }

    // updatePersonalById(id: string, body: PostPersonalParams): Observable<PersonalInterface> {
    //     return this.httpClient.put(this.endpointUrl + `${id}`, body).pipe(
    //         map((res: any) => res),
    //         tap(() => {
    //             this.messageService.add({
    //                 severity: 'success',
    //                 summary: 'تائید عملیات',
    //                 detail: 'اطلاعات پرسنل با موفقیت ویرایش گردید.',
    //                 life: 3000,
    //             });
    //         }),
    //         catchError((error: HttpErrorResponse) => throwError(() => error))
    //     );
    // }

    deletePersonalById(id: string): Observable<any> {
        return this.httpClient.delete(this.endpointUrl + `${id}`);
    }

    // getIncludedPersonnel(quotaWorkFlowId, params): Observable<GetAllPersonalResponse> {
    //     return this.httpClient.get(this.endpointUrl + `get-included-personnel/${quotaWorkFlowId}`, { params }).pipe(
    //         map((res: any) => res),
    //         catchError((error: HttpErrorResponse) => throwError(() => error))
    //     );
    // }

    // getDividedPersonnel(quotaWorkFlowId: number, params) {
    //     return this.httpClient
    //         .get(`${this.endpointUrl}get-divided-personnel/${quotaWorkFlowId}`, { params })
    //         .pipe(map((item: any) => item));
    // }

    // PersonalWithoutAcount(organId) {
    //     return this.httpClient.get(`${this.endpointUrl}personal-without-account/${organId}`);
    // }

    // getAllResendPerson(params) {
    //     return this.httpClient
    //         .get(`${this.endpointUrl}get-redispatched-not-having-resend`, {
    //             params,
    //         })
    //         .pipe(map((item: any) => item));
    // }
}

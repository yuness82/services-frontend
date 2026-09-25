import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, map, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
    GetAllLearningParams,
    GetAllPersonalResponse,
    PersonalInterface,
    PostPersonalParams,
} from '../../@interfaces/PersonalInterface.interface';
import { ObjectToQueryString } from '../../@helpers/StringToObject.helper';
import { MessageService } from 'primeng/api';

@Injectable({
    providedIn: 'root',
})
export class PersonalService {
    protected endpointUrl: string = `${environment.apiUrl}volunteer-info/`;
    constructor(private httpClient: HttpClient, private messageService: MessageService) {}

    getAll(params): Observable<{ total: number; data: PersonalInterface[] }> {
        return this.httpClient
            .get(this.endpointUrl + `get-all`, {
                params,
            })
            .pipe(
                map((res: any) => res),
                catchError((error: HttpErrorResponse) => throwError(() => error))
            );
    }
    getByCourseId(id, params): Observable<{ total: number; data: PersonalInterface[] }> {
        return this.httpClient.get(this.endpointUrl + `get-by-courseId/${id}${ObjectToQueryString(params)}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }
    getPersonSummaryReport(data: { personnelId: string }): Observable<PersonalInterface> {
        return this.httpClient.get(this.endpointUrl + `get-personal-summary-report/${data.personnelId}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }
    getAllLearning(params: GetAllLearningParams): Observable<GetAllPersonalResponse> {
        return this.httpClient
            .get(this.endpointUrl + `get-all-learning`, {
                params,
            })
            .pipe(
                map((res: any) => res),
                catchError((error: HttpErrorResponse) => throwError(() => error))
            );
    }

    fetchUserById(id: number): Observable<PersonalInterface> {
        return this.httpClient.get(this.endpointUrl + `${id}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }
    fetchPersonelDetailById(id: number): Observable<PersonalInterface> {
        return this.httpClient.get(this.endpointUrl + `get-detail-personnel/${id}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }
    updatePersonal(personalId: string, body): Observable<PersonalInterface> {
        return this.httpClient.put(this.endpointUrl + personalId, body).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }

    createPersonal(body: PostPersonalParams): Observable<PersonalInterface> {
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

    updatePersonalById(id: string, body: PostPersonalParams): Observable<PersonalInterface> {
        return this.httpClient.put(this.endpointUrl + `${id}`, body).pipe(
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

    deletePersonalById(id: string): Observable<any> {
        return this.httpClient.delete(this.endpointUrl + `${id}`);
    }

    getIncludedPersonnel(quotaWorkFlowId, params): Observable<GetAllPersonalResponse> {
        return this.httpClient.get(this.endpointUrl + `get-included-personnel/${quotaWorkFlowId}`, { params }).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }

    getDividedPersonnel(quotaWorkFlowId: number, params) {
        return this.httpClient
            .get(`${this.endpointUrl}get-divided-personnel/${quotaWorkFlowId}`, { params })
            .pipe(map((item: any) => item));
    }

    PersonalWithoutAcount(organId) {
        return this.httpClient.get(`${this.endpointUrl}personal-without-account/${organId}`);
    }

    getAllResendPerson(params) {
        return this.httpClient
            .get(`${this.endpointUrl}get-redispatched-not-having-resend`, {
                params,
            })
            .pipe(map((item: any) => item));
    }
}

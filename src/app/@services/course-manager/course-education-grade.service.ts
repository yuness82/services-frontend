import { ObjectToQueryString } from '@/@helpers/StringToObject.helper';
import {
    GetAllCourseEducationGradeResponse,
    PostCourseEducationGradeParams,
} from '@/@interfaces/CourseEducationGrade.interface';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root',
})
export class CourseEducationGradeService {
    protected endpointUrl: string = `${environment.apiUrl}course-education-grade/`;
    constructor(private httpClient: HttpClient, private messageService: MessageService) {}

    getAllCourseEducationGrade(params?): Observable<any> {
        return this.httpClient.get(this.endpointUrl + `get-all/${ObjectToQueryString(params)}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

    getDataById(courseEducationGradeId: number): Observable<any> {
        return this.httpClient.get(`${this.endpointUrl}${courseEducationGradeId}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }

    editCourseEducationGrade(id, data): Observable<GetAllCourseEducationGradeResponse> {
        return this.httpClient.put(this.endpointUrl + id, data).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

    newCourseEducationGrade(data): Observable<PostCourseEducationGradeParams> {
        return this.httpClient.post(this.endpointUrl, data).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

    deleteCourseEducationGrade(id: number): Observable<any> {
        return this.httpClient.delete(this.endpointUrl + `${id}`).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => throwError(() => error))
        );
    }
}

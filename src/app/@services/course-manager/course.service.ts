import { ObjectToQueryString } from "@/@helpers/StringToObject.helper";
import { ICourse } from "@/@interfaces/business-interfaces/course.interface";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, catchError, map, throwError } from "rxjs";
import { environment } from "src/environments/environment";

@Injectable({
    providedIn: "root",
})
export class CourseService {
    protected endpointUrl: string = `${environment.apiUrl}course/`;
    constructor(
        private httpClient: HttpClient) { }

    getAllCourse(params?): Observable<any> {
        return this.httpClient.get(this.endpointUrl + `get-all/${ObjectToQueryString(params)}`).pipe(
            map((res: any) => res
            ),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

    getCourseById(id: number | string): Observable<any> {
        return this.httpClient.get(this.endpointUrl + id).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error)
            })
        )
    }

    editCourse(id, data): Observable<any> {
        return this.httpClient.put(this.endpointUrl + id, data).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

    newCourse(data: ICourse): Observable<any> {
        return this.httpClient.post(this.endpointUrl, data).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }

    deleteCourse(id): Observable<any> {
        return this.httpClient.delete(this.endpointUrl + id).pipe(
            map((res: any) => res),
            catchError((error: HttpErrorResponse) => {
                return throwError(() => error);
            })
        );
    }
}
import { Observable, EMPTY, throwError } from 'rxjs';
import {
    HttpBackend,
    HttpClient,
    HttpErrorResponse,
    HttpHeaders,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { LocalstorageService } from './localstorage.service';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import QueryParamHelper from '@/@helpers/URLQueryParamHelper';
import isObjectValid from '@/@helpers/ObjectValid';
import queryBuilderHelper from '@/@helpers/QueryParamsBuilder.helper';

@Injectable({
    providedIn: 'root',
})
export class ApiClientService {
    private httpClientRefreshToken: HttpClient;
    constructor(
        private urlQueryParamHelper : QueryParamHelper,
        private http: HttpClient,
        private handler: HttpBackend,
        private localStorageService: LocalstorageService
    ) {
        this.httpClientRefreshToken = new HttpClient(handler);
    }

    getHeaderConfig(): any {
        const token = this.localStorageService.getToken();
        if (token) {
            return {
                Authorization: token || '',
                'Cache-Control': 'no-cache',
                Pragma: 'no-cache',
                Expires: '0',
            };
        }
    }

    handleError(error: HttpErrorResponse) {
        return throwError(() => new Error());
    }

    handleRefreshTokenError(error: HttpErrorResponse) {
        if (error?.status === 401) {
            this.localStorageService.clear();
            window.location.href = `${environment.oauthApiUrl}client/system/logout`;
        }
        return EMPTY;
    }

    getNewTokenByRefreshToken<T>(): Observable<T> {
        const request = {
            refreshToken: this.localStorageService.getRefreshToken(),
        };
        return this.httpClientRefreshToken
            .post<T>(environment.oauthApiUrl + 'auth/refresh-token', request, {
                withCredentials: true,
                observe: 'response',
            })
            .pipe(
                map((res: any) => res.body.data.token),
                catchError((error: HttpErrorResponse) =>
                    this.handleRefreshTokenError(error)
                )
            );
    }

    get<T>(
        api: string,
        query?: { [key: string]: string },
        customBase?: string,
        additionalHeaders: any = {},
    ): Observable<T> {
        
        /* uncumment below code to store the filter values in URL QueryParams */
        // if (query && isObjectValid(query)) {
        //     this.urlQueryParamHelper.addObjToQueryParam(query)
        // }

        const queryParams = queryBuilderHelper(query)
        const apiUrl =
            (customBase ?? environment.apiUrl) + api + queryParams;
    
        return this.http
            .get<T>(apiUrl, {
                headers: new HttpHeaders({
                    ...additionalHeaders,
                }),
                observe: 'response',
            })
            .pipe(
                map((res: any) => res.body),
                catchError((error: HttpErrorResponse) =>
                    this.handleError(error)
                )
            );
    }

    post<T>(
        api: string,
        data: any,
        additionalHeaders: any = {},
        customBase?: string
    ): Observable<T> {
        return this.http
            .post<T>((customBase ?? environment.apiUrl) + api, data, {
                headers: new HttpHeaders({
                    ...additionalHeaders,
                }),
                observe: 'response',
            })
            .pipe(
                map((res: any) => res.body),
                catchError((error: HttpErrorResponse) =>
                    this.handleError(error)
                )
            );
    }

    Put<T>(
        api: string,
        data?: any,
        additionalHeaders: any = {},
        customBase?: string
    ): Observable<T> {
        return this.http
            .put<T>((customBase ?? environment.apiUrl) + api, data, {
                headers: new HttpHeaders({
                    ...additionalHeaders,
                }),
                observe: 'response',
            })
            .pipe(
                map((res: any) => res.body),
                catchError((error: HttpErrorResponse) =>
                    this.handleError(error)
                )
            );
    }

    patch<T>(
        api: string,
        data: any,
        additionalHeaders: any = {},
        customBase?: string
    ): Observable<T> {
        return this.http
            .patch<T>((customBase ?? environment.apiUrl) + api, data, {
                headers: new HttpHeaders({
                    ...additionalHeaders,
                }),
                observe: 'response',
            })
            .pipe(
                map((res: any) => res.body),
                catchError((error: HttpErrorResponse) =>
                    this.handleError(error)
                )
            );
    }

    delete<T>(
        api: string,
        additionalHeaders: any = {},
        customBase?: string
    ): Observable<T> {
        return this.http
            .delete<T>((customBase ?? environment.apiUrl) + api, {
                headers: new HttpHeaders({
                    ...additionalHeaders,
                }),
                observe: 'response',
            })
            .pipe(
                map((res: any) => res.body),
                catchError((error: HttpErrorResponse) =>
                    this.handleError(error)
                )
            );
    }
}

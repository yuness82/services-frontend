import { ApiClientService } from '@/@services/api-client.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';


@Injectable({
  providedIn: 'root'
})
export class JobFinderService {
  protected endpointUrl: string = `${environment.apiUrl}job-information/`;
  constructor(private apiService: ApiClientService, private httpClient: HttpClient,
  ) { }

  getJobInformationById(jobId: string | number): Observable<any> {
    const apiUrl = "job-information/" + jobId.toString()
    return this.apiService.get(apiUrl)
  }

  getAllJobsInfo(params: any) {
    return this.httpClient.get(this.endpointUrl + `get-all`, { params }).pipe(
      map((res: any) => res),
      catchError((error: HttpErrorResponse) => {
        return throwError(() => error);
      })
    );
  }
}

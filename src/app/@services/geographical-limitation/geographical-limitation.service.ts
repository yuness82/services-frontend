import { Injectable } from "@angular/core";
import { Observable, catchError, map, tap, throwError } from "rxjs";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { environment } from "../../../environments/environment";
import {
  GetAllResponse,

} from "../../@interfaces/Workflow.interface";
import { MessageService } from "primeng/api";




@Injectable({
  providedIn: "root",
})
export class GeographicalLimitationService {
  protected endpointUrl: string = `${environment.apiUrl}geographical-limitation/`;
  constructor(
    private httpClient: HttpClient,
    private messageService: MessageService
  ) {}

  NewLimitedGeographicalPlaceToForce(
    newDataToPost: any
  ): Observable<GetAllResponse> {
   
    return this.httpClient.post(this.endpointUrl, newDataToPost).pipe(
      map((res: any) => res),
      tap(() =>
        this.messageService.add({
          severity: "success",
          detail: "با موفقیت اضافه گردید"
        })
      ),
      catchError((error: HttpErrorResponse) => {
        return throwError(() => error);
      })
    );
  }

  editCurrentGeographicalPlace(id:string,params:Object):Observable<GetAllResponse>{
        return this.httpClient.put(this.endpointUrl + `${id}`, params).pipe(
      map((res: any) => res),
      tap(() =>
        this.messageService.add({
          severity: "success",
          detail: "با موفقیت ویرایش گردید",
        })
      ),
      catchError((error: HttpErrorResponse) => {
        return throwError(() => error);
      })
    );
  }
  getGeographicalPlace(id: string,params:any): Observable<GetAllResponse> {
    return this.httpClient.get(this.endpointUrl + 'get-all-by-forceId/' + id,{params}).pipe(
      map((res: any) => res),
      catchError((error: HttpErrorResponse) => {
        return throwError(() => error);
      })
    );
  }
  removeLimitedGeographicalPlaceFromForce(id:string): Observable<GetAllResponse> {
    return this.httpClient.delete(this.endpointUrl + id).pipe(
      map((res: any) => res),
      tap(() => {
        this.messageService.add({
          severity: "success",
          detail:' حذف گردید',
        });
      })
    );
  }
}

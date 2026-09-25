import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from "../../../environments/environment";


@Injectable({
    providedIn: "root",
})
export class NotificationService {
    notificationUrl:string=`${environment.apiUrl}oauth/client/`
    constructor(
        private httpClient:HttpClient
    ) {
    }

    getStystemNotification(systemId:number):Observable<any> {
        return this.httpClient.get(`${this.notificationUrl}system-notification/${systemId}`)
    }
    insertToSeenNotification(systemId:number,systemNotificationIds){
        return this.httpClient.post(`${this.notificationUrl}system-notification/${systemId}`, systemNotificationIds);
      }


}

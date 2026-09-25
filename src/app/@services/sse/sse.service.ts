import { BehaviorSubject, Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { EventSourcePolyfill } from 'event-source-polyfill'
import {ApiClientService} from "@/@services/api-client.service";
import {LocalstorageService} from "@/@services/localstorage.service";
import {environment} from "../../../environments/environment";
import {SystemMessage, SystemNotification} from "@/@interfaces/system-interfaces/Sse.interface";

@Injectable({
    providedIn: 'root'
})
export class SseService {

    onlineUsers: BehaviorSubject<[]> = new BehaviorSubject([]);
    systemMessage: BehaviorSubject<any> = new BehaviorSubject([]);


    constructor(private localStorageService: LocalstorageService, private apiClientService: ApiClientService) { }

    getSystemNotifications(): void {
        const token = this.localStorageService.getToken();
        if (token) {
            const source = new EventSourcePolyfill(`${environment.apiUrl}notification/send-message`, {
                headers: {
                    Accept: 'text/event-stream',
                    Authorization: token || '',
                },
            });
            source.onmessage = (data: SystemNotification) => {
                const parsedData: SystemMessage = JSON.parse(data.data);
                parsedData.endTime = new Date().toString()
                if (data.type === 'message') {

                    const newMessage = this.systemMessage.value.push(parsedData);
                    this.systemMessage.next(this.systemMessage.value.filter(Boolean));
                }
            };
            source.onerror = (e) => {
            };
        }
    }

    getAllSystemNotifications(): any {
        let apiUrl = 'oauth/client/get-notification';

        return this.apiClientService.get(apiUrl).subscribe({
            next: (response: SystemMessage[]) => {
                this.systemMessage.next(response);
            },
            error: (err) => {
                return err;
            },
        });
    }

    notificationChecked(notificationId: number | string) {
        let apiUrl = 'oauth/client/update-read-notification/' + notificationId;
        return this.apiClientService.Put(apiUrl);
    }
}

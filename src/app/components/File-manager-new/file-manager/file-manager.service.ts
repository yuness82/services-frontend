import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, catchError, map, tap, throwError } from "rxjs";
import { environment } from "../../../../environments/environment";
import { FileInterface, GetFileByStreamIdResponse, PostUploadFileResponse } from "../../../@interfaces/File.interface";
import { MessageService } from "primeng/api";


@Injectable({
    providedIn: "root",
})
export class FileManagerService {

    protected endpointUrl: string = `${environment.apiUrl}file-manager/`;
    constructor(
        private httpClient: HttpClient,
        private messageService: MessageService
    ) {}

    postUpload(params): Observable<PostUploadFileResponse> {
        return this.httpClient.post(this.endpointUrl + 'upload', params).pipe(
            map((item: any) => {
                this.messageService.add({
                    severity: "success",
                    summary: "عملیات موفق!",
                    detail: "فایل با موفقیت آپلود شد",
                    life: 3000,
                });
                return item
            }),
        )
    }

    
    getByStreamId(streamId: string): Observable<GetFileByStreamIdResponse> {
        return this.httpClient.get(this.endpointUrl + streamId).pipe(
            map((item: any) => item),
            )
        }
        
    deleteByStreamIdList(streamIdList: string) {
        return this.httpClient.delete(this.endpointUrl + streamIdList).pipe(
            map((item: any) => {
                this.messageService.add({
                    severity: "success",
                    summary: "عملیات موفق!",
                    detail: "عملیات حذف با موفقیت انجام شد",
                    life: 3000,
                });
                return item
            }),
        )
    }
}



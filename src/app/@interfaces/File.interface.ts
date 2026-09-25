import { BaseInterface, BaseResponseQueryRawInterface, BaseResponseRawInterface } from "./common/BaseResponse.interface";

export interface FileInterface extends BaseInterface {
    fileName: string
    documentId: string
    DocumentId: string
    DocumentName: string
    DocumentTitle: string
}
export interface FileStreamInterface {
    FileStreamContent: {
        type: string
        data: number[]
    }
    FileType: string
    FileName: string
}
export type PostUploadFileResponse = BaseResponseQueryRawInterface<FileInterface>
export type GetFileByStreamIdResponse = BaseResponseRawInterface<FileStreamInterface>
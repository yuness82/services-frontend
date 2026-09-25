import { FileUploadStatus } from "../enum/FileUploadStatus.enum";

export class FileModel {
    id?: string;
    file?: File;
    fileName?: string;
    name?: string;
    title: string;
    status?: FileUploadStatus;
    streamID?: string;
}
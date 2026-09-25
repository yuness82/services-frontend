export interface FileOutputModel {
    streamID: string;
    name: string;
    title: string;
}

export interface FileTypeModel {
    id: string
    documentId: string
    documentTitle: string
    documentName: string
}
export interface FileUploadResultModel {
    data: {
        id: string
        fileName: string
    }[]
}
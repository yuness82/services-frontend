export interface IexamCreate{
    questionTitle: string;
    order: number;
    examId: number;
    isDescriptive: boolean;
    attachments: IexamAttachment[];
    options:IexamOption[];
}
export interface IexamAttachment{
    fileName: string;
    attachmentId: string;
}

export interface IexamOption{
    optionDesc: string;
    order: number;
    attachments: IexamAttachment[];
}
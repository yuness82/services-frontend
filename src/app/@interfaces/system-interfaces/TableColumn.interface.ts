export default interface TableColumnDetail {
    title: string;
    key: string;
    field?: string;
    render?: (value: any) => {} 
}
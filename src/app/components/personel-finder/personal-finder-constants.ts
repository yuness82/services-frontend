import TableColumnDetail from "@/@interfaces/system-interfaces/TableColumn.interface"

const PERSONAL_FINDER_TABLE_COLUMNS: TableColumnDetail[] = [
    {
        title: 'ردیف',
        key: 'row',
        field: "Row"
    },
    {
        title: 'شماره پرسنلی',
        key: 'personalNo',
        field: "PersonnelNo"
    },
    {
        title: 'نام',
        key: 'FirstName',
        field: "FirstName"
    },
    {
        title: 'نام خانوادگی',
        key: 'LastName',
        field: "LastName"
    },
    {
        title: 'کد ملی',
        key: 'NationalCode',
        field: "NationalCode"
    }
]

export default PERSONAL_FINDER_TABLE_COLUMNS 


/****************** BASE_INFO_DATA_TYPES *******************/
class variablesFilter {
  suspendGroupId?: number;
  isActive?: boolean;
  personalNo?: number;
}

class variablesDataValueModel {
  id: number;
  suspendGroupId: number;
  fromDate: string;
  toDate: string;
  isActive: boolean;
  personalNo: number;
  comment?: string;

}


export {
  variablesFilter,
  variablesDataValueModel,
}
/****************** BASE_INFO_DATA_TYPES *******************/ 
class BaseInfoDataValueModel {
  id?: number;
  isEditable?: boolean;
  systemId?: string;
  name?: string
}

class BaseInfoGetResponseModel {
  data: Array<BaseInfoDataValueModel>
  total: number
}

class BaseInfoPostPatchResponseModel {
    data: BaseInfoDataValueModel
    status: number
    success: boolean
    message: string
}

class BaseInfoDataModel {
  id: number
  systemId: string
  name: string
  parent: string
  items: Array<string>
  isEditable: true
}

class GetBaseinfoFilterDataModel {
  limit?: number
  page?: number
  search?: string
}

class BaseInfoFilterList {
  name: string
}

/****************** BASE_INFO_ITEM_DATA_TYPES *******************/ 
class GetBaseIteminfoFilterDataModel {
  limit: number
  page: number
}

class BaseItemListDataModel {
  id: number
  code: number
  name: string
  parent: string
  baseInfo: BaseInfoDataModel
  isActive: boolean
}

class BaseItemDetailDataModel {
  id: number
  code: number
  name: string
  isActive: boolean
  baseInfo?: BaseInfoDataModel
}

class BaseItemGetResponseDataModel {
  data: Array<BaseItemListDataModel>
  count: number
  total: number
  page: number
  pageCount: number
}

class PostNewBaseItemDataModel {
  name: string
  baseInfoId: number
  isActive: boolean
  code?: number
}

/********* GENERAL_DATA_TYPES *********/
enum CardStatusColor {
  WARNING = 'warning',
  PRIMARY = 'primary',
  SUCCESS = 'success'
}

export {
  BaseItemDetailDataModel,
  BaseInfoFilterList,
  PostNewBaseItemDataModel,
  BaseItemGetResponseDataModel,
  BaseItemListDataModel,
  GetBaseinfoFilterDataModel,
  BaseInfoDataValueModel,
  BaseInfoGetResponseModel,
  GetBaseIteminfoFilterDataModel,
  CardStatusColor,
  BaseInfoPostPatchResponseModel
}
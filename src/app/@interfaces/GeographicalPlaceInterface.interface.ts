import { BaseInfoItemInterface } from "./system-interfaces/BaseInfoItem.interface"
import { BaseInterface, BaseResponseQueryInterface } from "./system-interfaces/BaseResponse.interface"

export interface GeographicalPlaceInterface extends BaseInterface {
  title: string
  parentId: number
  typeId: number
  itemCode: string
  baseCode: string
  leftId: number
  rightId: number
  levelNumber: number
  isParent: boolean
  type: BaseInfoItemInterface
  parent: GeographicalPlaceInterface
}

export type GetGeographicalPlacesResponse = BaseResponseQueryInterface<GeographicalPlaceInterface>
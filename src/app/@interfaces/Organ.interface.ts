import { BaseInfoItemInterface } from "./system-interfaces/BaseInfoItem.interface"
import { BaseInterface } from "./system-interfaces/BaseResponse.interface"

export interface OrganInterface extends BaseInterface {
    organTypeId: number
    leftId: number
    rightId: number
    levelNumber: number
    serialNumber: string
    paragraphNumber: string
    forceId: number
    deactivateDate: string
    title: string
    organCode: string
    organType: BaseInfoItemInterface
    force: BaseInfoItemInterface
    parent: OrganInterface
    operationalIdList?: number[] | string
    checkUserOrganScope?: boolean
    ParentId: string
    Title: string
    LeftId: number
    RightId: number
    LevelNumber: number
    DeactiveDate: string
    IsParent: number
}

export type GetVirtualOrganResponse = OrganInterface[]
export interface GetUserVirtualByOrganIdAndPermissions {
    id: number,
    permissionFilter: number
    deactiveStatus?: string | null
}
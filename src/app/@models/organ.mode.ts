import { BaseItemModel } from "./base-item.model"

export class OrganModel {
    id: number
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
    organType: BaseItemModel
    force: BaseItemModel
    parent: OrganModel
    operationalIdList?: number[] | string
    checkUserOrganScope?: boolean
}

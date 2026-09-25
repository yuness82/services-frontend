import { IDucument } from "../@interfaces/Document.interface"
import { PersonalInterface } from "../@interfaces/PersonalInterface.interface"
import { BaseItemModel } from "./base-item.model"

export interface OrderMatterModel {
    id: string
    workflowId: string
    changeTypeId: number
    changeType: BaseItemModel
    recordStatusId: number
    recordStatus: BaseItemModel
    documentId: number
    document: BaseItemModel
    personalId: string
    comment: string
    documents: IDucument[]
    previous: OrderMatterModel
    next: OrderMatterModel
    order: OrderMatterModel
    personal: Partial<PersonalInterface>
    documentType: BaseItemModel
    documentTitle: string
    personel:PersonalInterface
}
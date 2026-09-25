import { BaseItemModel } from "../../@models/base-item.model";

export interface IMissionMatter {
  missionTypeId: number;
  missionOrganId: number;
  foreignOrganId: number;
  missionReasonId: number;
  startDate: string;
  endDate: string;
  missionDuration: string;
  comment: string;
  missionType: BaseItemModel
  foreignOrgan: BaseItemModel
  missionOrgan: BaseItemModel
  missionReason: BaseItemModel
}

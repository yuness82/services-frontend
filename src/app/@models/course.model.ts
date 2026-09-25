import { BaseInfoModel } from "./base-info.model";
import { OrganModel } from "./organ.model";

export class CourseModel {
  id: number;
  courseCode: number;
  courseTitle:string
  organId: number;
  courseTypeId: number;
  startDate: string
  endDate: string
  terminateDate: string
  organ: OrganModel
  courseType: BaseInfoModel
  courseStatus: BaseInfoModel
  isExemptFromWar: boolean
  quotaWorFlow: string[]
  courseEducationLevel: BaseInfoModel
  organIds: number[]
  courseTypeIds: number[]
  educationLevelIds: number[];
  personNumber:number
}

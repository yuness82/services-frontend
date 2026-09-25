import { PersonalTypeEnum } from "@/@enums/PersonalType.enum";
import { BaseInfoModel } from "../@models/base-info.model";
import { GeographicalPlaceInterface } from "./GeographicalPlaceInterface.interface";
import { BasePaginatedInterface, BaseResponseQueryInterface } from "./system-interfaces/BaseResponse.interface";

export interface PersonalInterface {
  DegreeTitle: string;
  FatherName: string;
  FirstName: string;
  FullName: string;
  LastName: string;
  NationalCode: string;
  OrganTitle: string;
  PersonnelId: string;
  PersonnelNo: string;
  ReleaseDate: string;
  SendDate: string;
  WorkingStatusTitle: string;
  type: number;
  nationalNo: string;
  id?: string;
  idNo: string;
  birthPlace: GeographicalPlaceInterface;
  birthPlaceId?: string;
  issuePlace: GeographicalPlaceInterface;
  issuePlaceId?: string;
  location: GeographicalPlaceInterface;
  locationId: string;
  birthDate: string;
  issueDate: string;
  address: string;
  telephoneNumber: string;
  mobileNumber: string;
  postalCode: string;
  nationality: BaseInfoModel;
  nationalityId?: string;
  motherTongue: BaseInfoModel;
  motherTongueId?: string;
  religion: BaseInfoModel;
  religionId?: string;
  accent: BaseInfoModel;
  accentId?: string;
  height: string;
  weight: string;
  clothingSize: BaseInfoModel;
  clothingSizeId?: string;
  hatSize: BaseInfoModel;
  hatSizeId?: string;
  shoeSize: BaseInfoModel;
  shoeSizeId?: string;
  bloodGroup: BaseInfoModel;
  bloodGroupId?: string;
  eyeColor: BaseInfoModel;
  eyeColorId?: string;
  brotherCount: string;
  sisterCount: string;
  imageId: string;
  isPersonnelReadyToService?: boolean
  CountRows?: number
}

export type GetAllPersonalResponse = BaseResponseQueryInterface<PersonalInterface>


export type PostPersonalParams = Partial<PersonalInterface>
export type GetAllLearningParams = { organId: number, hasProperty: boolean }

export type GetPersonalInfoByTypeAndCode = {
  personalType: PersonalTypeEnum
  personalCode: string
}

export interface PersonalInfoInterface {
  // type: PersonalTypeEnum
  nationalNo: string
  firstName: string
  lastName: string
  // personelNo: string
  // organID: string
}
export type PostPersonalInfoParams = Partial<PersonalInfoInterface> & BasePaginatedInterface
export type PersonalInfoQueryResponse = BaseResponseQueryInterface<PersonalInterface>
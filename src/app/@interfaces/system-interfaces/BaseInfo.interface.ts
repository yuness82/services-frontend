import { BaseResponseQueryInterface } from "./BaseResponse.interface";

interface BaseInfoInterface {
  id: number;
  systemId: number;
  name: string;
  isEditable: boolean;
}

type BaseInfoResponse = BaseResponseQueryInterface<BaseInfoInterface>;

export { BaseInfoInterface, BaseInfoResponse };

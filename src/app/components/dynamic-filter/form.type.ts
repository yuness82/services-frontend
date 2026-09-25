import { PersonalTypeEnum } from "@/@enums/PersonalType.enum";

export type IFormStructure = {
  type:
    | "text"
    | "datepicker"
    | "inputswitch"
    | "multiselect"
    | "organtree"
    | "organfinder"
    | "dropdown"
    | "autocomplete"
    | "personalfinder"
    | "placefinder"
    | "inputMask"
    | "number"
    | "applicantfinder"
    | "dutypersonalfinder";
  // | 'payvarpersonalfinder'; // این نیاز به پیاده سازی دارد
  label: string;
  name: string;
  value?: string | number | boolean;
  selectOptions?: { label: string; value: number | string | boolean }[];
  column: string;
  mask?: string;
  defaultValue?: string | number | boolean;
  onChange?: (evnet: any, b?: any, c?: any) => void;
  validations?: {
    validation: any;
    name:
      | "required"
      | "maxlength"
      | "pattern"
      | "max"
      | "min"
      | "maxLength"
      | "email";
    message?: string;
  }[];
  selecteablePlaceTypes?: number[];
  autoCompleteSuggestions?: any[];
  disabled?: boolean;
  filter?: boolean;
  virtualScroll?: boolean;
  personalType?: PersonalTypeEnum
};

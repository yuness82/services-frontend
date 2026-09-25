import { PersonMatterButton } from "../@interfaces/PersonMatter.interface";
import * as moment from "jalali-moment";

const convertMiladiToShamsi = (date: string): string => {
  if (!date) return;
  return moment.from(date, "en").locale("fa").format("YYYY-MM-DD");
};

const returnRelationType = (object) => object?.relationType?.name;

const returnCheckMark = (data) => {
  return data ? "pi pi-check" : "pi pi-times";

};

const checkEncouragementUnit = (dataObj) => {
  if (!dataObj) return;

  const encourageAmount = dataObj["encourageAmount"];
  const encourageDuration = dataObj["encourageDuration"];

  if (encourageAmount) return encourageAmount + " " + "تومان";
  if (encourageDuration) return encourageDuration + " " + "روز";
};

const checkPunishment = (dataObj) => {
  if (!dataObj) return;

  const punishmentAmount = dataObj["punishmentAmount"];
  const punishmentDuration = dataObj["punishmentDuration"];

  if (punishmentAmount) return punishmentAmount + " " + "تومان";
  if (punishmentDuration) return punishmentDuration + " " + "روز";
};

const concatMedicalLimitaions = (limitaions: any[]) => {
  let concatedLimitations = "";
  limitaions.forEach((item, index) => {
    concatedLimitations += item.limitation.name;
    if (index < limitaions.length - 1) {
      concatedLimitations += " | ";
    }
  });
  return concatedLimitations;
};

const addTextToValue = (value: any, text: string): string => {
  if (!value) return;
  return value + " " + text;
};

const valueChecker = (value) => {
  if (!value) {
    return "تعریف نشده";
  }
};

export const ButtonLists: PersonMatterButton[] = [
  {
    label: "اطلاعات فردی",
    href: "info",
    color: "primary",
    apiUrl: '',
    columns: [
      { field: "", header: "ویژگی" },
      { field: "", header: "تاریخ تغییر" },
    ],
  },
  {
    label: "اطلاعات کارگزینی",
    href: "recruitment-information",
    color: "primary",
    apiUrl: '',

  },
  {
    label: "اضافه خدمت سنواتی فراجا",
    href: "punishment-faraja",
    apiUrl: "punishment",
    color: "danger",
    columns: [
      { field: "", header: "نوع دستور" },
      { field: "", header: "شماره دستور" },
    ],
    moreInfo: {
      api: "punishment",
      fields: [
        { parentField: "approver", name: "name", label: "مصوب کننده تنبیه" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { name: "comment", label: "توضیحات" },

        // {  name: "document", label: "document" },
        { name: "documentTitle", label: "مدرک" },
        { name: "documentType", label: "نوع مدرک" },

        {
          name: "grantDate",
          label: "تاریخ تنبیه",
          formatter: convertMiladiToShamsi,
        },
        { parentField: "personal", name: "firstName", label: "نام" },
        { parentField: "personal", name: "lastName", label: "خانوادگی نام" },
        { parentField: "personal", name: "nationalNo", label: "کد ملی" },

        { name: "punishmentAmount", label: " مقدار تنبیه" },
        { name: "punishmentDuration", label: " مدت تنبیه" },
        { name: "workflowId", label: " شماره گردشکار" },
        { parentField: "punishmentReason", name: "name", label: " علت تنبیه" },
        { parentField: "punishmentType", name: "name", label: " نوع تنبیه" },
      ],
    },
  },
  {
    label: "کسر خدمت فراجا",
    href: "service-deduction-faraja",
    color: "danger",
    generateReportsUrl:"service-deduction",
    nameReport:"mostakhrajeServiceDeduction.json",
    apiUrl: 'service-deduction',
    columns: [
      { field: "", header: "" },
      { field: "", header: "" },
    ],
    moreInfo: {
      api: "service-deduction",
      fields: [
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { name: "comment", label: "توضیحات" },

        // {  name: "document", label: "document" },
        { name: "documentTitle", label: "مدرک" },
        { name: "documentType", label: "نوع مدرک" },
        { parentField: "deductionType", name: "name", label: "نوع کسر خدمت" },

        { parentField: "personal", name: "lastName", label: "نام خانوادگی " },
        { parentField: "personal", name: "nationalNo", label: "کد ملی" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },

        { name: "workflowId", label: " شماره گردشکار" },
      ],
    },
  },
  {
    label: "نهست",
    href: "absence",
    color: "primary",
    apiUrl: 'absence',
    generateReportsUrl:"absence",
    nameReport:"mostakhrajeAbsence.json",
    columns: [
      {
        field: "absenceDate",
        header: "تاریخ نهست",
        formatter: convertMiladiToShamsi,
      },
      {
        field: "absenceDuration",
        header: "مدت زمان نهست",
        formatter: (value) => addTextToValue(value, "روز"),
      },
    ],
    moreInfo: {
      api: "absence",
      fields: [
        {
          name: "absenceDate",
          label: "تاریخ نهست",
          formatter: convertMiladiToShamsi,
        },
        {
          name: "absenceDuration",
          label: "مدت نهست",
          formatter: (value) => addTextToValue(value, "روز"),
        },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "شماره حساب پرسنل",
    href: "personnel-account",
    color: "primary",
    apiUrl: 'personal-account',
    generateReportsUrl:"personal-account",
    nameReport:"mostakhrajePersonalAccount.json",
    columns: [
      { parentField: "bank", field: "name", header: "بانک افتتاح کننده حساب" },
      { parentField: "accountType", field: "name", header: "نوع حساب" },
      { field: "accountNumber", header: "شماره حساب" },
    ],
    moreInfo: {
      api: "personal-account",
      fields: [
        { parentField: "bank", name: "name", label: "بانک افتتاح کننده حساب" },
        { parentField: "accountType", name: "name", label: "نوع حساب" },
        { name: "accountNumber", label: "شماره حساب" },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "انتصاب",
    href: "assignment",
    color: "primary",
    apiUrl: 'assignment',
    generateReportsUrl:"assignment",
    nameReport:"mostakhrajeAssignment.json",

    columns: [
      { parentField: "job", field: "jobTitle", header: "عنوان شغل" },
      { field: "codM42", header: "کد ماده 42" },
      { parentField: "job", field: "rowCode", header: "بند" },
      { parentField: "job", field: "sectionCode", header: "سطر" },
      { parentField: "job", field: "serialUnit", header: "سریال یگان" },
      {
        field: "assignmentDate",
        header: "تاریخ انتصاب",
        formatter: convertMiladiToShamsi,
      },
      {
        field: "assignmentEndDate",
        header: "تاریخ  خروج انتصاب",
        formatter: convertMiladiToShamsi,
      },
    ],
    moreInfo: {
      api: "assignment",
      fields: [
        { parentField: "job", name: "jobTitle", label: "عنوان شغل" },
        { name: "codM42", label: "کد ماده 42" },
        { parentField: "job", name: "rowCode", label: "بند" },
        { parentField: "job", name: "sectionCode", label: "سطر" },
        { parentField: "job", name: "serialUnit", label: "سریال یگان" },
        {
          name: "assignmentDate",
          label: "تاریخ انتصاب",
          formatter: convertMiladiToShamsi,
        },
        {
          name: "assignmentEndDate",
          label: "تاریخ  خروج انتصاب",
          formatter: convertMiladiToShamsi,
        },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "کفالت",
    href: "dependent-add",
    color: "primary",
    apiUrl: 'dependent-add',
    generateReportsUrl:"dependent-add",
    nameReport:"mostakhrajeDependentAdd.json",
    columns: [
      {
        parentField: "dependentInformation",
        field: "firstName",
        header: "نام",
      },
      {
        parentField: "dependentInformation",
        field: "lastName",
        header: "نشان",
      },
      {
        parentField: "dependentInformation",
        field: "nationalNo",
        header: "کد ملی",
      },
      {
        field: "dependentInformation",
        header: "نسبت",
        formatter: returnRelationType,
      },
      { parentField: "dependencyReason", field: "name", header: "علت کفالت" },
      {
        field: "startDate",
        header: "تاریخ شروع کفالت",
        formatter: convertMiladiToShamsi,
      },
    ],
    moreInfo: {
      api: "dependent-add",
      fields: [
        {
          parentField: "dependentInformation",
          name: "firstName",
          label: "نام",
        },
        {
          parentField: "dependentInformation",
          name: "lastName",
          label: "نشان",
        },
        {
          parentField: "dependentInformation",
          name: "nationalNo",
          label: "کد ملی",
        },
        {
          name: "dependentInformation",
          label: "نسبت",
          formatter: returnRelationType,
        },
        { parentField: "dependencyReason", name: "name", label: "علت کفالت" },
        {
          name: "startDate",
          label: "تاریخ شروع کفالت",
          formatter: convertMiladiToShamsi,
        },
        {
          name: "weddingGift",
          label: "هدیه ازدواج",
          formatter: (value) => value ? "بله" :"خیر",
        },
        { name: "comment", label: "توضیحات" },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "تغییر اطلاعات شناسنامه ای  عائله",
    href: "dependent-information-change",
    color: "primary",
    apiUrl:'dependent-information-change',
    generateReportsUrl:"dependent-information-change",
    nameReport:"mostakhrajeDependentInformationChange.json",
    columns: [
      { parentField: "dependentInfo", field: "firstName", header: "نام" },
      { parentField: "dependentInfo", field: "lastName", header: "نشان" },
      { parentField: "dependentInfo", field: "nationalNo", header: "کد ملی" },
      { parentField: "dependentInfo", field: "fatherName", header: "نام پدر" },
      {
        field: "changeDate",
        header: "تاریخ تغییر",
        formatter: convertMiladiToShamsi,
      },
    ],
    moreInfo: {
      api: "dependent-information-change",
      fields: [
        { parentField: "dependentInfo", name: "firstName", label: "نام" },
        { parentField: "dependentInfo", name: "lastName", label: "نشان" },
        { parentField: "dependentInfo", name: "nationalNo", label: "کد ملی" },
        { parentField: "dependentInfo", name: "fatherName", label: "نام پدر" },
        {
          name: "changeDate",
          label: "تاریخ تغییر",
          formatter: convertMiladiToShamsi,
        },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "خروج از کفالت",
    href: "dependent-remove",
    color: "primary",
    apiUrl: 'dependent-remove',
    generateReportsUrl:"dependent-remove",
    nameReport:"mostakhrajeDependentRemove.json",
    columns: [
      {
        parentField: "dependentInformation",
        field: "firstName",
        header: "نام ",
      },
      {
        parentField: "dependentInformation",
        field: "lastName",
        header: "نشان",
      },
      {
        parentField: "dependentInformation",
        field: "nationalNo",
        header: "شماره ملی",
      },
      {
        field: "removeDate",
        header: "تاریخ خروج از کفالت",
        formatter: convertMiladiToShamsi,
      },
      {
        parentField: "dependencyRemoveReason",
        field: "name",
        header: "علت خروج از کفالت",
      },
      { field: "deathCost", header: "هزینه فوت", icon: returnCheckMark, formatter:()=>"" },
    ],
    moreInfo: {
      api: "dependent-remove",
      fields: [
        {
          parentField: "dependentInformation",
          name: "firstName",
          label: "نام ",
        },
        {
          parentField: "dependentInformation",
          name: "lastName",
          label: "نشان",
        },
        {
          parentField: "dependentInformation",
          name: "nationalNo",
          label: "شماره ملی",
        },
        {
          name: "removeDate",
          label: "تاریخ خروج از کفالت",
          formatter: convertMiladiToShamsi,
        },
        {
          parentField: "dependencyRemoveReason",
          name: "name",
          label: "علت خروج از کفالت",
        },
        {
          name: "deathCost",
          label: "هزینه فوت",
          formatter: (value) => (value ? "دارد" : "ندارد"),
        },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "تشویق",
    href: "encouragement",
    color: "primary",
    apiUrl: 'encouragement',
    generateReportsUrl:"encouragement",
    nameReport:"mostakhrajeEncouragement.json",
    columns: [
      { parentField: "encouragementType", field: "name", header: "نوع تشویق" },
      {
        parentField: "encouragementReason",
        field: "name",
        header: "علت تشویق",
      },
      {
        field: "grantDate",
        header: "تاریخ تشویق",
        formatter: convertMiladiToShamsi,
      },
      {
        customValue: true,
        header: " مقدار/مدت تشویق",
        formatter: checkEncouragementUnit,
      },
    ],
    moreInfo: {
      api: "encouragement",
      fields: [
        {
          parentField: "encouragementType",
          name: "name",
          label: "نوع تشویق",
        },
        {
          parentField: "encouragementReason",
          name: "name",
          label: "علت تشویق",
        },
        {
          name: "grantDate",
          label: "تاریخ تشویق",
          formatter: convertMiladiToShamsi,
        },
        {
          name: "encourageAmount",
          label: " مقدار تشویق",
          formatter: (value) =>
            value ? addTextToValue(value, "تومان") : "تعریف نشده",
        },
        {
          name: "encourageDuration",
          label: " مدت تشویق",
          formatter: (value) =>
            value ? addTextToValue(value, "روز") : "تعریف نشده",
        },
        { parentField: "approver", name: "name", label: "تایید کننده" },
        { name: "comment", label: "توضیحات" },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },

  {
    label: "فرار",
    href: "escape",
    color: "primary",
    apiUrl: 'escape',
    generateReportsUrl:"escape",
    nameReport:"mostakhrajeEscape.json",
    columns: [
      {
        field: "escapeDate",
        header: "تاریخ شروع فرار",
        formatter: convertMiladiToShamsi,
      },
      {
        field: "returnDate",
        header: "تاریخ بازگشت فرار",
        formatter: convertMiladiToShamsi,
      },
      { field: "escapeDuration", header: "مدت فرار" },
    ],
    moreInfo: {
      api: "escape",
      fields: [
        {
          name: "escapeDate",
          label: "تاریخ شروع فرار",
          formatter: convertMiladiToShamsi,
        },
        {
          name: "returnDate",
          label: "تاریخ بازگشت فرار",
          formatter: convertMiladiToShamsi,
        },
        { name: "escapeDuration", label: "مدت فرار" },
        { parentField: "approver", name: "name", label: "تایید کننده" },
        { name: "comment", label: "توضیحات" },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "استراحت پزشکی/بستری",
    href: "medical-rest",
    color: "primary",
    apiUrl: 'medical-rest',
    generateReportsUrl:"medical-rest",
    nameReport:"mostakhrajeMedicalRest.json",
    columns: [
      { parentField: "restType", field: "name", header: "نوع" },
      {
        parentField: "restrictionType",
        field: "name",
        header: "قیود/غیر قیود",
      },
      {
        field: "startDate",
        header: "تاریخ شروع",
        formatter: convertMiladiToShamsi,
      },
      {
        field: "endDate",
        header: "تاریخ پایان",
        formatter: convertMiladiToShamsi,
      },
      {
        field: "restDuration",
        header: "مدت",
        formatter: (value) => addTextToValue(value, "روز"),
      },
    ],
    moreInfo: {
      api: "medical-rest",
      fields: [
        { parentField: "restType", name: "name", label: "نوع" },
        {
          parentField: "restrictionType",
          name: "name",
          label: "قیود/غیر قیود",
        },
        {
          name: "startDate",
          label: "تاریخ شروع",
          formatter: convertMiladiToShamsi,
        },
        {
          name: "endDate",
          label: "تاریخ پایان",
          formatter: convertMiladiToShamsi,
        },
        {
          name: "restDuration",
          label: "مدت",
          formatter: (value) => addTextToValue(value, "روز"),
        },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "وضعیت پزشکی پرسنل",
    href: "medical-primary",
    color: "primary",
    apiUrl:'medical-status',
    generateReportsUrl:"medical-status",
    nameReport:"mostakhrajeMedicalStatus.json",
    columns: [
      {
        field: "hospitalSendDate",
        header: "تاریخ اعزام به بیمارستان",
        formatter: convertMiladiToShamsi,
      },
      {
        field: "hospitalizationDate",
        header: "تاریخ بستری",
        formatter: convertMiladiToShamsi,
      },
      {
        field: "releaseDate",
        header: "تاریخ ترخیص",
        formatter: convertMiladiToShamsi,
      },
      {
        field: "grantDate",
        header: "تاریخ برخورداری از طبقه",
        formatter: convertMiladiToShamsi,
      },
      { parentField: "hospital", field: "name", header: "بیمارستان محل بستری" },
      { parentField: "medicalLevel", field: "name", header: "طبقه پزشکی" },
      { parentField: "medicalLevelType", field: "name", header: "نوع طبقه" },
      { field: "levelDuration", header: "مدت طبقه" },
      {
        field: "disabilityPercent",
        header: "درصد از کار افتادگی",
        formatter: (value) => addTextToValue(value, "%"),
      },
      { parentField: "commissionPlace", field: "name", header: "محل کمیسیون" },
      { parentField: "medicalLevelReason", field: "name", header: "علت طبقه" },
      {
        field: "medicalLimitation",
        header: "نوع محدودیت",
        formatter: concatMedicalLimitaions,
      },
    ],
    moreInfo: {
      api: "medical-status",
      fields: [
        {
          name: "hospitalSendDate",
          label: "تاریخ اعزام به بیمارستان",
          formatter: convertMiladiToShamsi,
        },
        {
          name: "hospitalizationDate",
          label: "تاریخ بستری",
          formatter: convertMiladiToShamsi,
        },
        {
          name: "releaseDate",
          label: "تاریخ ترخیص",
          formatter: convertMiladiToShamsi,
        },
        {
          name: "grantDate",
          label: "تاریخ برخورداری از طبقه",
          formatter: convertMiladiToShamsi,
        },
        { parentField: "hospital", name: "name", label: "بیمارستان محل بستری" },
        { parentField: "medicalLevel", name: "name", label: "طبقه پزشکی" },
        { parentField: "medicalLevelType", name: "name", label: "نوع طبقه" },
        { name: "levelDuration", label: "مدت طبقه" },
        {
          name: "disabilityPercent",
          label: "درصد از کار افتادگی",
          formatter: (value) => addTextToValue(value, "%"),
        },
        { parentField: "commissionPlace", name: "name", label: "محل کمیسیون" },
        {
          name: "comment",
          label: "توضیحات",
          class: "col-8 mb-4 flex flex-col",
        },
        {
          parentField: "medicalLevelReason",
          name: "name",
          label: "علت طبقه",
          class: "col-12 mb-4 flex flex-col",
        },
        {
          name: "medicalLimitation",
          label: "نوع محدودیت",
          formatter: concatMedicalLimitaions,
          class: "col-12 mb-4 flex flex-col",
        },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "تحصیلات",
    href: "education",
    color: "primary",
    apiUrl: 'personnelEducationalDegree',
    columns: [
      {parentField:"grade", field: "name", header: "مقطع تحصیلی" },
      { parentField:"level", field: "name", header: "مدرک تحصیلی" },
      { parentField:"field", field: "name", header: "رشته تحصیلی" },
    ],
    moreInfo: {
      api: "personnelEducationalDegree",
      fields: [
        { parentField:"grade",name: "name", label: "مقطع تحصیلی" },
        {  parentField:"level",name: "name", label: "مدرک تحصیلی" },
        { parentField:"field", name: "name", label: "رشته تحصیلی" },
      ],
    },
  },
  {
    label: "ماموریت",
    href: "mission",
    color: "primary",
    apiUrl: 'mission',
    generateReportsUrl:"mission",
    nameReport:"mostakhrajeMission.json",
    columns: [
      { parentField: "missionType", field: "name", header: "نوع مامور" },
      { parentField: "missionReason", field: "name", header: "علت ماموریت" },
      {
        parentField: "missionOrgan",
        field: "title",
        header: "یگان محل ماموریت",
      },
      {
        field: "startDate",
        header: "تاریخ شروع",
        formatter: convertMiladiToShamsi,
      },
      {
        field: "endDate",
        header: "تاریخ پایان",
        formatter: convertMiladiToShamsi,
      },
      { field: "missionDuration", header: "مدت ماموریت" },
    ],
    moreInfo: {
      api: "mission",
      fields: [
        { parentField: "missionType", name: "name", label: "نوع مامور" },
        { parentField: "missionReason", name: "name", label: "علت ماموریت" },
        {
          parentField: "missionOrgan",
          name: "title",
          label: "یگان محل ماموریت",
        },
        {
          name: "startDate",
          label: "تاریخ شروع",
          formatter: convertMiladiToShamsi,
        },
        {
          name: "endDate",
          label: "تاریخ پایان",
          formatter: convertMiladiToShamsi,
        },
        { name: "missionDuration", label: "مدت ماموریت" },
        { name: "comment", label: "توضیحات" },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "مناطق عملیاتی",
    href: "operational-area",
    color: "primary",
    apiUrl: 'operational-area',
    generateReportsUrl:"operational-area",
    nameReport:"mostakhrajeOperationalArea.json",
    columns: [
      { parentField: "areaType", field: "name", header: "نوع منطقه" },
      {
        field: "startDate",
        header: "تاریخ شروع",
        formatter: convertMiladiToShamsi,
      },
      {
        field: "endDate",
        header: "تاریخ پایان",
        formatter: convertMiladiToShamsi,
      },
      { field: "workDuration", header: "مدت" },
    ],
    moreInfo: {
      api: "operational-area",
      fields: [
        { parentField: "areaType", name: "name", label: "نوع منطقه" },
        {
          name: "startDate",
          label: "تاریخ شروع",
          formatter: convertMiladiToShamsi,
        },
        {
          name: "endDate",
          label: "تاریخ پایان",
          formatter: convertMiladiToShamsi,
        },
        { name: "workDuration", label: "مدت" },
        { name: "comment", label: "توضیحات" },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "سایر پرداخت ها",
    href: "other-pay",
    color: "primary",
    apiUrl: 'other-pay',
    generateReportsUrl:"other-pay",
    nameReport:"mostakhrajeOtherPay.json",
    columns: [
      { parentField: "payReason", field: "name", header: "علت پرداخت" },
      { parentField: "payType", field: "name", header: "نوع پرداخت" },
      {
        field: "payAmount",
        header: "مبلغ/مقدار پرداخت",
        formatter: (value) => addTextToValue(value, "تومان"),
      },
      {
        field: "payDate",
        header: "تاریخ پرداخت",
        formatter: convertMiladiToShamsi,
      },
    ],
    moreInfo: {
      api: "other-pay",
      fields: [
        { parentField: "payReason", name: "name", label: "علت پرداخت" },
        { parentField: "payType", name: "name", label: "نوع پرداخت" },
        {
          name: "payAmount",
          label: "مبلغ/مقدار پرداخت",
          formatter: (value) => addTextToValue(value, "تومان"),
        },
        {
          name: "payDate",
          label: "تاریخ پرداخت",
          formatter: convertMiladiToShamsi,
        },
        { name: "comment", label: "توضیحات" },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "تغییر اطلاعات شناسنامه ای",
    href: "personnel-information-change",
    color: "primary",
    apiUrl:'personal-information-change',
    generateReportsUrl:"personal-information-change",
    nameReport:"mostakhrajePersonalInformationChange.json",
    columns: [
      { field: "firstName", header: "نام" },
      { field: "lastName", header: "نشان" },
      { field: "fatherName", header: "نام پدر" },
      {
        field: "changeDate",
        header: "تاریخ تغییر",
        formatter: convertMiladiToShamsi,
      },
    ],
    moreInfo: {
      api: "personal-information-change",
      fields: [
        { name: "firstName", label: "نام" },
        { name: "lastName", label: "نشان" },
        { name: "fatherName", label: "نام پدر" },
        {
          name: "changeDate",
          label: "تاریخ تغییر",
          formatter: convertMiladiToShamsi,
        },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "ترفیعات",
    href: "promotion",
    color: "primary",
    apiUrl:'promotion',
    generateReportsUrl:"promotion",
    nameReport:"mostakhrajePromotion.json",
    columns: [
      { parentField: "promotionType", field: "name", header: "نوع ترفیع" },
      { parentField: "degreeType", field: "name", header: "نوع درجه" },
      { parentField: "degree", field: "name", header: "درجه" },
      {
        field: "promotionDate",
        header: "تاریخ ترفیع",
        formatter: convertMiladiToShamsi,
      },
    ],
    moreInfo: {
      api: "promotion",
      fields: [
        { parentField: "promotionType", name: "name", label: "نوع ترفیع" },
        { parentField: "degreeType", name: "name", label: "نوع درجه" },
        { parentField: "degree", name: "name", label: "درجه" },
        {
          name: "promotionDate",
          label: "تاریخ ترفیع",
          formatter: convertMiladiToShamsi,
        },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "تنبیهات",
    href: "punishment",
    color: "primary",
    apiUrl: 'punishment',
    generateReportsUrl:"punishment",
    nameReport:"mostakhrajePunishment.json",
    columns: [
      { parentField: "punishmentType", field: "name", header: "نوع تنبیه" },
      { parentField: "punishmentReason", field: "name", header: "علت تنبیه" },
      {
        field: "grantDate",
        header: "تاریخ تنبیه",
        formatter: convertMiladiToShamsi,
      },
      {
        customValue: true,
        header: "مقدار/مدت تنبیه",
        formatter: checkPunishment,
      },
    ],
    moreInfo: {
      api: "punishment",
      fields: [
        { parentField: "punishmentType", name: "name", label: "نوع تنبیه" },
        { parentField: "punishmentReason", name: "name", label: "علت تنبیه" },
        {
          name: "grantDate",
          label: "تاریخ تنبیه",
          formatter: convertMiladiToShamsi,
        },
        {
          name: "punishmentAmount",
          label: "مقدار تنبیه",
          formatter: (value) => addTextToValue(value, "تومان"),
        },
        {
          name: "punishmentDuration",
          label: "مدت تنبیه",
          formatter: (value) => addTextToValue(value, "روز"),
        },
        { name: "comment", label: "توضیحات" },
        { parentField: "approver", name: "name", label: "توضیحات" },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "بخشش اضافه خدمت",
    href: "punishment-forgiveness",
    color: "primary",
    apiUrl: 'punishment-forgiveness',
    generateReportsUrl:"punishment-forgiveness",
    nameReport:"mostakhrajePunishmentForgiveness.json",
    columns: [
      { parentField: "forgivenessType", field: "name", header: "نوع بخشش" },
      {
        field: "forgivenessDate",
        header: "تاریخ بخشش",
        formatter: convertMiladiToShamsi,
      },
      {
        field: "forgivenessDuration",
        header: "مدت بخشش",
        formatter: (value) => addTextToValue(value, "روز"),
      },
    ],
    moreInfo: {
      api: "punishment-forgiveness",
      fields: [
        { parentField: "forgivenessType", name: "name", label: "نوع بخشش" },
        {
          name: "forgivenessDate",
          label: "تاریخ بخشش",
          formatter: convertMiladiToShamsi,
        },
        {
          name: "forgivenessDuration",
          label: "مدت بخشش",
          formatter: (value) => addTextToValue(value, "روز"),
        },
        { name: "comment", label: "توضیحات" },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "رهایی",
    href: "release",
    color: "primary",
    apiUrl: 'release',
    generateReportsUrl:"release",
    nameReport:"mostakhrajeRelease.json",
    columns: [
      { parentField: "releaseReason", field: "name", header: "علت رهایی" },
      {
        field: "releaseDate",
        header: "تاریخ رهایی",
        formatter: convertMiladiToShamsi,
      },
    ],
    moreInfo: {
      api: "release",
      fields: [
        { parentField: "releaseReason", name: "name", label: "علت رهایی" },
        {
          name: "releaseDate",
          label: "تاریخ رهایی",
          formatter: convertMiladiToShamsi,
        },
        { name: "comment", label: "توضیحات" },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "کسر خدمت",
    href: "service-deduction",
    color: "primary",
    apiUrl: 'service-deduction',
    generateReportsUrl:"service-deduction",
    nameReport:"mostakhrajeServiceDeduction.json",
    columns: [
      { parentField: "deductionType", field: "name", header: "نوع کسر خدمت" },
      { field: "deductionDuration", header: "مدت" },
    ],
    moreInfo: {
      api: "service-deduction",
      fields: [
        { parentField: "deductionType", name: "name", label: "نوع کسر خدمت" },
        { name: "deductionDuration", label: "مدت" },
        { name: "comment", label: "توضیحات" },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "سابقه خدمت",
    href: "service-history",
    color: "primary",
    apiUrl: 'service-history',
    generateReportsUrl:"service-history",
    nameReport:"mostakhrajeServiceHistory.json",
    columns: [
      {
        field: "startDate",
        header: "تاریخ شروع",
        formatter: convertMiladiToShamsi,
      },
      {
        field: "endDate",
        header: "تاریخ پایان",
        formatter: convertMiladiToShamsi,
      },
      { field: "workDuration", header: "مدت خدمت" },
      { parentField: "workPlace", field: "name", header: "محل خدمت" },
    ],
    moreInfo: {
      api: "service-history",
      fields: [
        {
          name: "startDate",
          label: "تاریخ شروع",
          formatter: convertMiladiToShamsi,
        },
        {
          name: "endDate",
          label: "تاریخ پایان",
          formatter: convertMiladiToShamsi,
        },
        { name: "workDuration", label: "مدت خدمت" },
        { parentField: "workPlace", name: "name", label: "محل خدمت" },
        { name: "comment", label: "توضیحات" },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "فوق العاده عملیاتی",
    href: "super-operational",
    color: "primary",
    apiUrl: 'super-operational',
    generateReportsUrl:"super-operational",
    nameReport:"mostakhrajeSuperOperational.json",
    columns: [
      {
        parentField: "operationalUnit",
        field: "title",
        header: "یگان عملیاتی",
      },
      {
        parentField: "coefficientType",
        field: "name",
        header: "نوع ضریب منطقه عملیاتی",
      },
      { parentField: "operationType", field: "name", header: "نوع عملیات" },
      {
        field: "operationDate",
        header: "تاریخ عملیات",
        formatter: convertMiladiToShamsi,
      },
      { field: "operationDuration", header: "مدت عملیات" },
    ],
    moreInfo: {
      api: "super-operational",
      fields: [
        {
          parentField: "operationalUnit",
          name: "title",
          label: "یگان عملیاتی",
        },
        {
          parentField: "coefficientType",
          name: "name",
          label: "نوع ضریب منطقه عملیاتی",
        },
        { parentField: "operationType", name: "name", label: "نوع عملیات" },
        {
          name: "operationDate",
          label: "تاریخ عملیات",
          formatter: convertMiladiToShamsi,
        },
        { name: "operationDuration", label: "مدت عملیات" },
        { name: "comment", label: "توضیحات" },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "نمره کمیسیون",
    href: "commission-grade",
    color: "primary",
    apiUrl: 'commission-grade',
    generateReportsUrl:"commission-grade",
    nameReport:"mostakhrajeCommissionGrade.json",
    columns: [
      { field: "personalId", header: "شناسه پرسنل حاضر در دوره" },
      { field: "score", header: "نمره" },
    ],
    moreInfo: {
      api: "commission-grade",
      fields: [
        { name: "personalId", label: "شناسه پرسنل حاضر در دوره" },
        { name: "score", label: "نمره" },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "ویژگی پرسنل",
    href: "personal-characteristic",
    color: "primary",
    apiUrl: 'personal-characteristic',
    generateReportsUrl:"personal-characteristic",
    nameReport:"mostakhrajePersonalCharacteristic.json",
    columns: [
      { parentField: "characteristic", field: "name", header: "ویژگی" },
      {
        field: "changeDate",
        header: "تاریخ تغییر",
        formatter: convertMiladiToShamsi,
      },
    ],
    moreInfo: {
      api: "personal-characteristic",
      fields: [
        { parentField: "characteristic", name: "name", label: "ویژگی" },
        {
          name: "changeDate",
          label: "تاریخ تغییر",
          formatter: convertMiladiToShamsi,
        },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "تغییر محل سکونت",
    href: "personel-location-change",
    color: "primary",
    apiUrl:'personnel-location-change',
    generateReportsUrl:"personnel-location-change",
    nameReport:"mostakhrajePersonnelLocationChange.json",
    columns: [
      { parentField: "location", field: "title", header: "موقعیت" },
      { field: "address", header: "آدرس" },
      { field: "telephoneNumber", header: "شماره تلفن" },
      { field: "postalCode", header: "کد‍ پستی" },
      {
        field: "actionDate",
        header: "تاریخ تغییر آدرس",
        formatter: convertMiladiToShamsi,
      },
    ],
    moreInfo: {
      api: "personnel-location-change",
      fields: [
        { parentField: "location", name: "title", label: "موقعیت" },
        { name: "address", label: "آدرس" },
        { name: "telephoneNumber", label: "شماره تلفن" },
        { name: "postalCode", label: "کد‍ پستی" },
        {
          name: "actionDate",
          label: "تاریخ تغییر آدرس",
          formatter: convertMiladiToShamsi,
        },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "مدرک تحصیلی پرسنل بی سواد",
    href: "personnel-education-degree-change",
    color: "primary",
    apiUrl:'personnel-education-degree-change',
    generateReportsUrl:"personnel-education-degree-change",
    nameReport:"mostakhrajePersonnelEducationDegreeChange.json",
    columns: [
      { parentField: "level", field: "name", header: "مقطع" },
      {
        field: "graduationDate",
        header: "تاریخ فارغ التحصیلی",
        formatter: convertMiladiToShamsi,
      },
    ],
    moreInfo: {
      api: "personnel-education-degree-change",
      fields: [
        { parentField: "level", name: "name", label: "مقطع" },
        {
          name: "graduationDate",
          label: "تاریخ فارغ التحصیلی",
          formatter: convertMiladiToShamsi,
        },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "تجدید دوره",
    href: "course-renewal",
    color: "primary",
    apiUrl: 'course-renewal',
    generateReportsUrl:"course-renewal",
    nameReport:"mostakhrajeCourseRenewal.json",
    columns: [
      { parentField: "renewalReason", field: "name", header: "علت تجدید دوره" },
      {
        field: "renewalDate",
        header: "تاریخ تجدید دوره",
        formatter: convertMiladiToShamsi,
      },
    ],
    moreInfo: {
      api: "course-renewal",
      fields: [
        { parentField: "renewalReason", name: "name", label: "علت تجدید دوره" },
        {
          name: "renewalDate",
          label: "تاریخ تجدید دوره",
          formatter: convertMiladiToShamsi,
        },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "استثناء دوره فرهنگی",
    href: "specialized-course-exception",
    color: "primary",
    apiUrl:'specialized-course-exception',
    generateReportsUrl:"specialized-course-exception",
    nameReport:"mostakhrajeSpecializedCourseException.json",
    columns: [
      { parentField: "exceptionType", field: "name", header: "نوع استثناء" },
    ],
    moreInfo: {
      api:"specialized-course-exception",
      fields: [
        {
          parentField: "exceptionType",
          name: "name",
          label: "استثناء دوره فرهنگی",
        },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
  {
    label: "انتقال",
    href: "transfer",
    color: "primary",
    apiUrl: 'transfer',
    generateReportsUrl:"transfer",
    nameReport:"mostakhrajeTransfer.json",

    columns: [
      {
        field: "transferDate",
        header: "تاریخ انتقال",
        formatter: convertMiladiToShamsi,
      },
      {
        field: "presentationDate",
        header: "تاریخ معرفی",
        formatter: convertMiladiToShamsi,
      },
      {
        field: "attendanceDate",
        header: "تاریخ اعلام حضور",
        formatter: convertMiladiToShamsi,
      },
      { parentField: "newOrgan", field: "title", header: "سازمان جدید" },
      {
        parentField: "previousForeignOrganization",
        field: "name",
        header: "سازمان قبلی",
      },
      { parentField: "transferReason", field: "name", header: "علت انتقال" },
    ],
    moreInfo: {
      api: "transfer",
      fields: [
        {
          name: "transferDate",
          label: "تاریخ انتقال",
          formatter: convertMiladiToShamsi,
        },
        {
          name: "presentationDate",
          label: "تاریخ معرفی",
          formatter: convertMiladiToShamsi,
        },
        {
          name: "attendanceDate",
          label: "تاریخ اعلام حضور",
          formatter: convertMiladiToShamsi,
        },
        { parentField: "newOrgan", name: "title", label: "سازمان جدید" },
        {
          parentField: "previousForeignOrganization",
          name: "name",
          label: "سازمان قبلی",
        },
        { parentField: "transferReason", name: "name", label: "علت انتقال" },
        { name: "workflowId", label: "شماره گردشکار" },
        { name: "documentTitle", label: "مدرک" },
        { parentField: "documentType", name: "name", label: "نوع مدرک" },
        { name: "documentId", label: "َشماره مدرک" },
        { parentField: "document", name: "name", label: "استنادیه قانونی" },
        { parentField: "changeType", name: "name", label: "نوع ماده دستور" },
        { parentField: "order", name: "orderNumber", label: "شماره دستور" },
        { parentField: "recordStatus", name: "name", label: "وضعیت" },
        {
          name: "previous",
          label: "شماره دستور عطفی",
          formatter: (value) => value?.order?.orderNumber,
        },
      ],
    },
  },
];

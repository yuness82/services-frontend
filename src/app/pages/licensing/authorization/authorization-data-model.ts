

/****************** Authorization_DATA_TYPES *******************/
class AuthorizationFilter {
  lnRuleId?: number;
  isDeleted?: boolean;
}

class AuthorizationDataValueModel {
  lnRuleId: number;
  documentId: number;

}


export {
  AuthorizationFilter,
  AuthorizationDataValueModel,
}
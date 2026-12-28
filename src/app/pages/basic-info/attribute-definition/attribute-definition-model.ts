

/****************** Rule_Fee_Rate_TYPES *******************/
class AttributeDefinitionFilter {
  dataType?: number | string;
  code?: string;
  displayName?: string;
}

class AttributeDefinitionDataValueModel {
  id: number;
  code: number;
  displayName: number;
  dataType: string;
}


export {
  AttributeDefinitionFilter,
  AttributeDefinitionDataValueModel,
}
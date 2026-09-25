export class TreeNodeEntity {
    id: number | string = ''
    ParentId: number | null = null
    Title: string = ''
    LeftId: number = null
    RightId: number = null
    LevelNumber: number = null
    DeactiveDate: null | Date = null 
    IsParent: number = null
  }

class OrganTreeNodeChildrenEntity {
  label: string
  leaf: boolean
  data: TreeNodeEntity  
}

export class OrganTreeNodeEntity {
  children?: OrganTreeNodeChildrenEntity[] = []
  data: TreeNodeEntity = new TreeNodeEntity()
  label: string
  expanded: boolean
  leaf: boolean
  parent: OrganTreeNodeEntity

}
  
export class OrganDetail {
    parentId?: number |string
    title: string = ''
    id: number | null = null
    leftId: number | null = null
    rightId: number | null = null
    levelNumber: number | null = null
    serialNumber: number | null = null
    organCode: number | null = null
    paragraphNumber: number | null = null
    personelNo: number | null = null
    deactivateDate: string | null = null;
    force: {
      id: number
      name: string
    } | null = null
    organType: {
      id: number
      name: string
    } | null = null
  }

export interface PayloadDTO {
    parentId: number,
    organTypeId: number,
    leftId: number,
    rightId: number,
    levelNumber: number,
    serialNumber: string,
    title: string,
    paragraphNumber: string,
    forceId: number,
    organCode: string,
    deactivateDate?: string | null;

}


export interface OrganFeatureEntity {
  organId: number,
  badWeatherDegreeId: number,
  changeDate?:string | number
  geographicalPlace: {
    title: string,
    itemCode: string | number,
    baseCode: string | number,
    levelNumber: number,
    isParent: boolean
  },
  organ: {
    id: number,
    title: string
  },
  areaType: {
    id: number,
    name: string
  },
  badWeatherDegree: {
    id: number,
    name: string
  },
  deprivationDegree: {
    id: number,
    name: string
  }
}
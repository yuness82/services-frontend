export interface BaseInterface {
    createdDate: string
    createdBy: number
    modifiedDate: string
    modifiedBy: number
    id: number
}
export interface BasePaginatedInterface {
    limit: number
    Limit?: number
    page?: number
    Page?: number
    sort?: { [key: string]: any }
}

export interface BaseResponseRawInterface<T> {
    data: T,
    message: string
    statusCode: number
}
export interface BaseResponseQueryRawInterface<T> {
    data?: BaseResponseQueryInterface<T>
    message?: string
    statusCode?: number
}


export type BaseResponseInterface<T> = T

export type BaseResponseQueryInterface<T> = T[] & {
    data: T[],
    total: number
}

export type TableQueryType = BaseResponseQueryInterface<undefined | unknown | any>

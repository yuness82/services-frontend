import { BaseInterface, BaseResponseQueryInterface } from "@/@interfaces/system-interfaces/BaseResponse.interface"

export interface CourseEducationGradeInterface extends BaseInterface {
    id: number,
    educationGradeId: number,
    educationFieldId: number,
    courseId: number,
    adjustedMin: number,
}

export type PostCourseEducationGradeParams = Partial<CourseEducationGradeInterface>

export type GetAllCourseEducationGradeResponse = BaseResponseQueryInterface<CourseEducationGradeInterface>
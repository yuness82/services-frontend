
export enum UserActionTypeEnum{
    FailLogin=1,
    LockUser=2,
    SuccessLogin=3
}
export const UserLoginActionType = [
    { label: 'ورود ناموفق', value:UserActionTypeEnum.FailLogin },
    { label: 'کاربران قفل شده', value: UserActionTypeEnum.LockUser },
    { label: 'ورود موفق', value: UserActionTypeEnum.SuccessLogin }
]
export interface IAction {
    name: string,
    label: string,
    icon?: string,
    class: string[],
    isInMenu: boolean,
    disable?:boolean,
    show?:boolean,
    action: () => void
}

export interface MenuItemRes {
    icon?: string;
    link?: string;
    resourceId?: number | null;
    resourceCode?: string | null;
    title?: string;
    children?: MenuItemRes[];
}
export interface FlatMenuItem {
    link: string;
    id: string
}
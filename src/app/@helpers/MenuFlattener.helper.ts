import { FlatMenuItem, MenuItemRes } from "../@interfaces/system-interfaces/MenuItem.interface";

export function flat(item: MenuItemRes): FlatMenuItem[] {
    var flatMenu: FlatMenuItem[] = [];
    if (item.link && item.resourceCode) {
        flatMenu.push({
            link: item.link,
            id: item.resourceCode
        });
    }
    if (item.children) {
        for (let i = 0; i < item.children.length; i++) {
            flatMenu = [
            ...flatMenu,
            ...flat(item.children[i])
           ];
        }
    }
    return flatMenu;
}

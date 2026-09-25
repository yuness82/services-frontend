import { MenuItemRes } from "./MenuItem.interface";

export default interface MenuResponse {
    data: MenuItemRes[],
    statusCode: 200,
    message: string
}
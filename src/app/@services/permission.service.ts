import { Injectable, OnInit } from "@angular/core";
import { Observable } from "rxjs";

import { FlatMenuItem } from "../@interfaces/system-interfaces/MenuItem.interface";
import { SecurityContextService } from "./security-context.service";

@Injectable({
  providedIn: "root",
})
export class PermissionService implements OnInit {
  private _permissionsRoutes: FlatMenuItem[] = [];
  private _permissonsList: string[] = [];
  constructor(private securityContext: SecurityContextService) {
    this.ngOnInit();
  }

  ngOnInit(): void {
    var c = 1
    setTimeout(() => {
      try {
        this._permissonsList =
          this.securityContext.decodeJwtToken(true).permissions || [];          
      } catch (e) {
        c++;
      }

    }, c * 100);
  }

  get permissionsRoutes() {
    return this._permissionsRoutes;
  }
  set permissionsRoutes(list: FlatMenuItem[]) {
    this._permissionsRoutes = list;
  }
  checkIdExistUrl(url:string,routes:any){
    if (routes.length == 0) return false;
    const links=routes.map((item:any)=>item.link)    
    const urls=url.split('?')[0].split('/')
    return links.includes('/'+urls[1]+'/'+urls[2])
  }

  public checkPermission(
    url: string,
    action: number
  ): Observable<boolean> {

    return new Observable<boolean>((subscriber) => {            
      if (
        this._permissionsRoutes.length == 0 ||
        this._permissonsList.length == 0
      ) {
        subscriber.error(1);
      } else {        
        const resource: FlatMenuItem[] = this._permissionsRoutes.filter((q) => {
          const urls=url.split('?')[0].split('/')          
          return q.link === '/'+urls[1]+'/'+urls[2]
        });        
        if (resource.length == 0) {          
          subscriber.error(2);
        } else {          
          const resourcesPermissions: string[] = this._permissonsList.filter(
            (q) => q.split(":")[0] == resource[0].id.toString()
          );          
          if (resourcesPermissions.length == 0) {            
            subscriber.error(3);
          } else {            
            const resourcesPermissionsActions: number[] =
              resourcesPermissions.map((q) => {
                return +q.split(":")[1];
              });
            if (resourcesPermissionsActions.includes(action)) {              
              subscriber.next(true);
              subscriber.complete();
            } else {              
              subscriber.next(false);
              subscriber.complete();
            }
          }
        }
      }
    });
  }
}

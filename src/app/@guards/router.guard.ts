import { Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, CanActivateChild,  Router, RouterStateSnapshot } from "@angular/router";
import { MessageService } from "primeng/api";
import { PermissionService } from "../@services/permission.service";
import { AppService } from "../@services/app.service";
import { map } from "rxjs";
import { flat } from "../@helpers/MenuFlattener.helper";
@Injectable({
  providedIn: 'root'
})
export class RouterGuard implements CanActivateChild {

  constructor(
    public messageService: MessageService,
    private permissionService: PermissionService,
    private router: Router,
    private appService: AppService,
  ) {

  }
  async canActivateChild(next: ActivatedRouteSnapshot, state: RouterStateSnapshot):Promise<boolean>{   
    if(state.url.startsWith('/auth')) return true
    if(state.url==='/') return true
    if(state.url==='/not-found') return true
    const allowedRoute:any =await this.getRoutes()
    const flatAllowRoutes=flat({ children: allowedRoute})
    if(this.permissionService.checkIdExistUrl(state.url,flatAllowRoutes)) return true;
    this.router.navigate(['/not-found'])
    return false
  }


  async getRoutes():Promise<any>{
    return new Promise((resolve,reject)=>{
      this.appService.getCurrentMenu().subscribe((menus: any) => {        
        if (menus === null) {
          this.appService.getMenu().pipe(
            map((res: any) => res?.data)
          ).subscribe((res: any) => {
            this.appService.setCurrentMenu(res)
            resolve(res)
          })
        }  
        menus?resolve(menus):null
      })
    })
    
  }
}

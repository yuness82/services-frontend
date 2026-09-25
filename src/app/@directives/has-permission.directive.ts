import { Router } from '@angular/router';
import {
  Directive,
  Input,
  OnInit,
  TemplateRef,
  ViewContainerRef,
} from "@angular/core";
import { of, timer } from "rxjs";
import { delay, delayWhen, mergeMap, retry, retryWhen } from "rxjs/operators";
import { Permissions } from "../@enums/Permissions.enum";
import { PermissionService } from "../@services/permission.service";
import { environment } from '../../environments/environment';
import { Action } from 'rxjs/internal/scheduler/Action';
/**
 * Usage: *hasPermission="'CREATE'" | *hasPermission="'READ'" | *hasPermission="'UPDATE'" | *hasPermission="'DELETE'"
 */
@Directive({
  selector: "[hasPermission]",
})
export class HasPermissionDirective implements OnInit {
  @Input() hasPermission = "";
  constructor(
    private _viewContainerRef: ViewContainerRef,
    private _templateRef: TemplateRef<any>,
    private permissionService: PermissionService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // if (!environment.production) {
    //   this._viewContainerRef.createEmbeddedView(this._templateRef);
    //   return;
    // }
    
    const URL = this.router.url;
    const ACTION = Permissions[this.hasPermission];    
    setTimeout(() => {
      this.permissionService
        .checkPermission(URL, +ACTION)
        .pipe(
          retryWhen(errs => errs.pipe(
              delayWhen(_ => timer(500))
            )
          )
        )
        .subscribe((hasPermission) => {            
            if (hasPermission) {
            this._viewContainerRef.createEmbeddedView(this._templateRef);
          } else {
            this._viewContainerRef.clear();
          }
        });
    }, 10);
  }
}

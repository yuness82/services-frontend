import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { AuthGuard } from "@/@services/auth.guard";
import { LicensingComponent } from "./licensing.component";
const routes: Routes = [

  {
    path: "",
    component: LicensingComponent,
    children: [

      {
        path: 'authorization',

        loadChildren: () => import('./authorization/authorization.module')
          .then(m => m.AuthorizationModule
          ),
        canActivate: [AuthGuard],
      },


      { path: '**', redirectTo: '' },
    ]
  },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LicensingRoutingModule { }
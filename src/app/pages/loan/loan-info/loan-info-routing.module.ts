import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { LoanInfoListComponent } from "./component/list/list.component";
import { CreateUpdateComponent } from "./component/create-update/create-update.component";
import { LoanInfoComponent } from "./loan-info.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
  {
    path: "",
    component: LoanInfoComponent,
    children: [
      {
        path: "",
        component: LoanInfoListComponent,
        canActivate: [AuthGuard],
      },
      {
        path: "create",
        component: CreateUpdateComponent,
        canActivate: [AuthGuard],
      },
      {
        path: "edit/:id",
        component: CreateUpdateComponent,
        canActivate: [AuthGuard],
      },
      {
        path: '**',
        redirectTo: ''
      }
    ]
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LoanInfoRoutingModule { }

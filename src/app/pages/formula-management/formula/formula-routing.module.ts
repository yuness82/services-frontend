import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { FormulaListComponent } from "./component/list/list.component";
import { CreateUpdateComponent } from "./component/create-update/create-update.component";
import { FormulaComponent } from "./formula.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
  {
    path: "",
    component: FormulaComponent,
    children: [
      {
        path: "",
        component: FormulaListComponent,
        canActivate: [AuthGuard],


      },
      {
        path: "create",
        component: CreateUpdateComponent,
        canActivate: [AuthGuard],


      },
      {
        path: "edit/:id/:category",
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
export class FormulaRoutingModule { }

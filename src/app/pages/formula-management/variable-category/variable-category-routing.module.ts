import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { VariableCategoryListComponent } from "./component/list/list.component";
import { CreateUpdateComponent } from "../formula/component/create-update/create-update.component";
import { VariableCategoryComponent } from "./variable-category.component";
import { AuthGuard } from "@/@services/auth.guard";
import { VariableCategoryModifyCreateComponent } from "./component/create-update/create-update.component";

const routes: Routes = [
  {
    path: "",
    component: VariableCategoryComponent,
    children: [
      {
        path: "",
        component: VariableCategoryListComponent,
        canActivate: [AuthGuard],


      },
      {
        path: "create",
        component: VariableCategoryModifyCreateComponent,
        canActivate: [AuthGuard],


      },
      {
        path: "edit/:id",
        component: VariableCategoryModifyCreateComponent,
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

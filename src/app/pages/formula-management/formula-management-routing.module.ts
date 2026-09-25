import { AuthGuard } from "@/@services/auth.guard";
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
const routes: Routes = [
  {
    path: 'formula',

    loadChildren: () => import('./formula/formula.module')
      .then(m => m.FormulaModule
      ),
    canActivate: [AuthGuard],

  },
  {

    path: 'variables',

    loadChildren: () => import('./variables/variables.module')
      .then(m => m.variablesModule
      ),
    canActivate: [AuthGuard],

  },
  {

    path: 'variable-category',

    loadChildren: () => import('./variable-category/variable-category.module')
      .then(m => m.VariableCategoryModule
      ),
    canActivate: [AuthGuard],

  },

  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FormulaManagementRoutingModule { }

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { AuthGuard } from "@/@services/auth.guard";
import { AccountHeadingComponent } from "./account-heading.component";
const routes: Routes = [

  {
    path: "",
    component: AccountHeadingComponent,
    children: [

      {
        path: 'account-payble-val',

        loadChildren: () => import('./account-payble-val/account-payble-val.module')
          .then(m => m.AccountPaybleValModule
          ),
        canActivate: [AuthGuard],
      },

      {
        path: 'account-next-year-income',

        loadChildren: () => import('./account-next-year-income/account-next-year-income.module')
          .then(m => m.AccountNextYearIncomeModule
          ),
        canActivate: [AuthGuard],
      },

      {
        path: 'account-loan-debt',

        loadChildren: () => import('./account-loan-debt/account-loan-debt.module')
          .then(m => m.AccountLoanDebtModule
          ),
        canActivate: [AuthGuard],
      },

      {
        path: 'account-loan-insurance',

        loadChildren: () => import('./account-loan-insurance/account-loan-insurance.module')
          .then(m => m.AccountLoanInsuranceModule
          ),
        canActivate: [AuthGuard],
      },

      {
        path: 'account-creditors',

        loadChildren: () => import('./account-creditors/account-creditors.module')
          .then(m => m.AccountCreditorsModule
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
export class AccountHeadingRoutingModule { }
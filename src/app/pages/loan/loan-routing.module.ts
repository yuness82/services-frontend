import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { LoanInfoListComponent } from "./loan-info/component/list/list.component";
import { NonPaymentListComponent } from "./non-payment/components/list/list.component";
import { NonPaymentModifyCreateComponent } from "./non-payment/components/modify-create/modify-create.component";
import { AuthGuard } from "@/@services/auth.guard";
const routes: Routes = [
  {

    path: 'loan-info',

    loadChildren: () => import('./loan-info/loan-info.module')
      .then(m => m.LoanInfoModule
      ),
    canActivate: [AuthGuard],

  },
  {

    path: 'non-payment',

    loadChildren: () => import('./non-payment/non-payment.module')
      .then(m => m.NonPaymentModule
      ),
    canActivate: [AuthGuard],

  },

  { path: '**', redirectTo: '' },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LoanRoutingModule { }

import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { AccountLoanDebtListComponent } from "./components/list/list.component";
import { AccountLoanDebtModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { AccountLoanDebtComponent } from "./account-loan-debt.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: AccountLoanDebtComponent,
        children: [
            {
                path: "",
                component: AccountLoanDebtListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: AccountLoanDebtModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: AccountLoanDebtModifyCreateComponent,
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
export class AccountLoanDebtRoutingModule { }

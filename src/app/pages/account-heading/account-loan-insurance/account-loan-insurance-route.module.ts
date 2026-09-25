import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { AccountLoanInsuranceListComponent } from "./components/list/list.component";
import { AccountLoanInsuranceModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { AccountLoanInsuranceComponent } from "./account-loan-insurance.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: AccountLoanInsuranceComponent,
        children: [
            {
                path: "",
                component: AccountLoanInsuranceListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: AccountLoanInsuranceModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: AccountLoanInsuranceModifyCreateComponent,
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
export class AccountLoanInsuranceRoutingModule { }

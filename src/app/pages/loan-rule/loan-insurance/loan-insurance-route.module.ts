import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { LoanInsuranceListComponent } from "./components/list/list.component";
import { LoanInsuranceModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { LoanInsuranceComponent } from "./loan-insurance.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: LoanInsuranceComponent,
        children: [
            {
                path: ":operation/:id",
                component: LoanInsuranceListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: LoanInsuranceModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: ":operation/:id",
                component: LoanInsuranceListComponent,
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
export class LoanInsuranceRoutingModule { }

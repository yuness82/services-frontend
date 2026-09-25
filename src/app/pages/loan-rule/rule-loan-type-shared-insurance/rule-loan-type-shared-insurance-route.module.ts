import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { RuleLoanTypeSharedInsuranceListComponent } from "./components/list/list.component";
import { RuleLoanTypeSharedInsuranceModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { RuleLoanTypeSharedInsuranceComponent } from "./rule-loan-type-shared-insurance.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: RuleLoanTypeSharedInsuranceComponent,
        children: [
            {
                path: "",
                component: RuleLoanTypeSharedInsuranceListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: RuleLoanTypeSharedInsuranceModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: RuleLoanTypeSharedInsuranceModifyCreateComponent,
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
export class RuleLoanTypeSharedInsuranceRoutingModule { }

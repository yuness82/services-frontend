import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { RuleInstallmentPeriodsListComponent } from "./components/list/list.component";
import { RuleInstallmentPeriodsModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { RuleInstallmentPeriodsComponent } from "./rule-installment-periods.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: RuleInstallmentPeriodsComponent,
        children: [
            {
                path: ":operation/:id",
                component: RuleInstallmentPeriodsListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: RuleInstallmentPeriodsModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: ":operation/:id",
                component: RuleInstallmentPeriodsListComponent,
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
export class RuleInstallmentPeriodsRoutingModule { }

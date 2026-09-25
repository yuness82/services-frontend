import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { RuleStopInstallmentDeductMonthListComponent } from "./components/list/list.component";
import { RuleStopInstallmentDeductMonthModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { RuleStopInstallmentDeductMonthComponent } from "./rule-stop-installment-deduct-month.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: RuleStopInstallmentDeductMonthComponent,
        children: [
            {
                path: "",
                component: RuleStopInstallmentDeductMonthListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: RuleStopInstallmentDeductMonthModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: RuleStopInstallmentDeductMonthModifyCreateComponent,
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
export class RuleStopInstallmentDeductMonthRoutingModule { }

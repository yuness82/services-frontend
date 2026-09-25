import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { RuleStopInstallmentSettlmentListComponent } from "./components/list/list.component";
import { RuleStopInstallmentSettlmentModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { RuleStopInstallmentSettlmentComponent } from "./rule-stop-installment-settlment.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: RuleStopInstallmentSettlmentComponent,
        children: [
            {
                path: "",
                component: RuleStopInstallmentSettlmentListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: RuleStopInstallmentSettlmentModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: RuleStopInstallmentSettlmentModifyCreateComponent,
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
export class RuleStopInstallmentSettlmentRoutingModule { }

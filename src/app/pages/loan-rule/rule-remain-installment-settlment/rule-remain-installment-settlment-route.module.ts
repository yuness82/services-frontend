import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { RuleRemainInstallmentSettlmentListComponent } from "./components/list/list.component";
import { RuleRemainInstallmentSettlmentModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { RuleRemainInstallmentSettlmentComponent } from "./rule-remain-installment-settlment.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: RuleRemainInstallmentSettlmentComponent,
        children: [
            {
                path: ":operator/:id",
                component: RuleRemainInstallmentSettlmentListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: RuleRemainInstallmentSettlmentModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: ":operator/:id",
                component: RuleRemainInstallmentSettlmentListComponent,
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
export class RuleRemainInstallmentSettlmentRoutingModule { }

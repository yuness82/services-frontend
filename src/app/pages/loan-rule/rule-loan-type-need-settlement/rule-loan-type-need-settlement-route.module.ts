import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { RuleLoanTypeNeedSettlementListComponent } from "./components/list/list.component";
import { RuleLoanTypeNeedSettlementModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { RuleLoanTypeNeedSettlementComponent } from "./rule-loan-type-need-settlement.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: RuleLoanTypeNeedSettlementComponent,
        children: [
            {
                path: "",
                component: RuleLoanTypeNeedSettlementListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: RuleLoanTypeNeedSettlementModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: RuleLoanTypeNeedSettlementModifyCreateComponent,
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
export class RuleLoanTypeNeedSettlementRoutingModule { }

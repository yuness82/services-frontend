import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { RuleLoanTypeNeedDeductRemainListComponent } from "./components/list/list.component";
import { RuleLoanTypeNeedDeductRemainModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { RuleLoanTypeNeedDeductRemainComponent } from "./rule-loan-type-need-deduct-remain.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: RuleLoanTypeNeedDeductRemainComponent,
        children: [
            {
                path: "",
                component: RuleLoanTypeNeedDeductRemainListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: RuleLoanTypeNeedDeductRemainModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: RuleLoanTypeNeedDeductRemainModifyCreateComponent,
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
export class RuleLoanTypeNeedDeductRemainRoutingModule { }

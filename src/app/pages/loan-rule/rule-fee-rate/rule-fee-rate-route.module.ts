import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { RuleFeeRateListComponent } from "./components/list/list.component";
import { RuleFeeRateModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { RuleFeeRateComponent } from "./rule-fee-rate.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: RuleFeeRateComponent,
        children: [
            {
                path: ":operation/:id",
                component: RuleFeeRateListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: RuleFeeRateModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: ":operation/:id",
                component: RuleFeeRateListComponent,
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
export class RuleFeeRateRoutingModule { }

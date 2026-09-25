import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { RuleGainRateListComponent } from "./components/list/list.component";
import { RuleGainRateModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { AuthGuard } from "@/@services/auth.guard";
import { RuleGainRateComponent } from "./rule-gain-rate.component";

const routes: Routes = [
    {
        path: "",
        component: RuleGainRateComponent,
        children: [
            {
                path: ":operation/:id",
                component: RuleGainRateListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: RuleGainRateModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: ":oparation/:id",
                component: RuleGainRateListComponent,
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
export class RuleGainRateRoutingModule { }

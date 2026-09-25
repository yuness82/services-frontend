import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { RuleEngineListComponent } from "./components/list/list.component";
import { RuleEngineModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { RuleEngineComponent } from "./rule-engine.component";
import { AuthGuard } from "@/@services/auth.guard";
import { RuleEngineShowComponent } from "./components/show/show.component";

const routes: Routes = [
    {
        path: "",
        component: RuleEngineComponent,
        children: [
            {
                path: "",
                component: RuleEngineListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: RuleEngineModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: ":operation/:id",
                component: RuleEngineShowComponent,
                canActivate: [AuthGuard],


            },

            {
                path: ":operation/:id",
                component: RuleEngineShowComponent,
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
export class RuleEngineRoutingModule { }

import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { RuleSuretyListComponent } from "./components/list/list.component";
import { RuleSuretyModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { RuleSuretyComponent } from "./rule-surety.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: RuleSuretyComponent,
        children: [
            {
                path: ":operator/:id",
                component: RuleSuretyListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: RuleSuretyModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: ":operator/:id",
                component: RuleSuretyListComponent,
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
export class RuleSuretyRoutingModule { }

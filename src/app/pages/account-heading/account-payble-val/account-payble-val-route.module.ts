import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { AccountPaybleValListComponent } from "./components/list/list.component";
import { AccountPaybleValModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { AccountPaybleValComponent } from "./account-payble-val.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: AccountPaybleValComponent,
        children: [
            {
                path: "",
                component: AccountPaybleValListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: AccountPaybleValModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: AccountPaybleValModifyCreateComponent,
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
export class AccountPaybleValRoutingModule { }

import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { AccountCreditorsListComponent } from "./components/list/list.component";
import { AccountCreditorsModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { AccountCreditorsComponent } from "./account-creditors.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: AccountCreditorsComponent,
        children: [
            {
                path: "",
                component: AccountCreditorsListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: AccountCreditorsModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: AccountCreditorsModifyCreateComponent,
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
export class AccountCreditorsRoutingModule { }

import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { AccountNextYearIncomeListComponent } from "./components/list/list.component";
import { AccountNextYearIncomeModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { AccountNextYearIncomeComponent } from "./account-next-year-income.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: AccountNextYearIncomeComponent,
        children: [
            {
                path: "",
                component: AccountNextYearIncomeListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: AccountNextYearIncomeModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: AccountNextYearIncomeModifyCreateComponent,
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
export class AccountNextYearIncomeRoutingModule { }

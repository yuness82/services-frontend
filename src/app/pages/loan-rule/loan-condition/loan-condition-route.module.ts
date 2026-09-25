import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { LoanConditionListComponent } from "./components/list/list.component";
import { LoanConditionModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { LoanConditionComponent } from "./loan-condition.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: LoanConditionComponent,
        children: [
            {
                path: ":operation/:id",
                component: LoanConditionListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: LoanConditionModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: ":operation/:id",
                component: LoanConditionListComponent,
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
export class LoanConditionRoutingModule { }

import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { LoanPaymentsListComponent } from "./components/list/list.component";
import { LoanPaymentsModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { LoanPaymentsComponent } from "./loan-payments.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: LoanPaymentsComponent,
        children: [
            {
                path: "",
                component: LoanPaymentsListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: LoanPaymentsModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: LoanPaymentsModifyCreateComponent,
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
export class LoanPaymentsRoutingModule { }

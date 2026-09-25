import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { LoanRequestsListComponent } from "./components/list/list.component";
import { LoanRequestsModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { LoanRequestsComponent } from "./loan-requests.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: LoanRequestsComponent,
        children: [
            {
                path: "",
                component: LoanRequestsListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: LoanRequestsModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: LoanRequestsModifyCreateComponent,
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
export class LoanRequestsRoutingModule { }

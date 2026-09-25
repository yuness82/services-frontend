import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { InstallmentListComponent } from "./components/list/list.component";
import { InstallmentModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { InstallmentComponent } from "./installment.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: InstallmentComponent,
        children: [
            {
                path: "",
                component: InstallmentListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: InstallmentModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: InstallmentModifyCreateComponent,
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
export class InstallmentRoutingModule { }

import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { NonPaymentListComponent } from "./components/list/list.component";
import { NonPaymentModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { NonPaymentComponent } from "./non-payment.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: NonPaymentComponent,
        children: [
            {
                path: "",
                component: NonPaymentListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: NonPaymentModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: NonPaymentModifyCreateComponent,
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
export class NonPaymentRoutingModule { }

import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { ArrangeInstallmentPeriodListComponent } from "./components/list/list.component";
import { ArrangeInstallmentPeriodModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { ArrangeInstallmentPeriodComponent } from "./arrange-installment-period.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: ArrangeInstallmentPeriodComponent,
        children: [
            {
                path: "",
                component: ArrangeInstallmentPeriodListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: ArrangeInstallmentPeriodModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: ArrangeInstallmentPeriodModifyCreateComponent,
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
export class ArrangeInstallmentPeriodRoutingModule { }

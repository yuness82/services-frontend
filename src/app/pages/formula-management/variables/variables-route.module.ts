import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { variablesListComponent } from "./components/list/list.component";
import { variablesModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { variablesComponent } from "./variables.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: variablesComponent,
        children: [
            {
                path: "",
                component: variablesListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: variablesModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: variablesModifyCreateComponent,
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
export class variablesRoutingModule { }

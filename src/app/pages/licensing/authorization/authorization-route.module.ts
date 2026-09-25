import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { AuthorizationListComponent } from "./components/list/list.component";
import { AuthorizationModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { AuthorizationComponent } from "./authorization.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: AuthorizationComponent,
        children: [
            {
                path: "",
                component: AuthorizationListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: AuthorizationModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: AuthorizationModifyCreateComponent,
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
export class AuthorizationRoutingModule { }

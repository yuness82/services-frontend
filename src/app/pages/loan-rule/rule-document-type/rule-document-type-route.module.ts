import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { RuleDocumentTypeListComponent } from "./components/list/list.component";
import { RuleDocumentTypeModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { RuleDocumentTypeComponent } from "./rule-document-type.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: RuleDocumentTypeComponent,
        children: [
            {
                path: ":operator/:id",
                component: RuleDocumentTypeListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: RuleDocumentTypeModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: ":operator/:id",
                component: RuleDocumentTypeListComponent,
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
export class RuleDocumentTypeRoutingModule { }

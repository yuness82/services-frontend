import { RouterModule, Routes } from "@angular/router";
import { NgModule } from "@angular/core";
import { AttributeDefinitionListComponent } from "./components/list/list.component";
import { AttributeDefinitionModifyCreateComponent } from "./components/modify-create/modify-create.component";
import { AttributeDefinitionComponent } from "./attribute-definition.component";
import { AuthGuard } from "@/@services/auth.guard";

const routes: Routes = [
    {
        path: "",
        component: AttributeDefinitionComponent,
        children: [
            {
                path: "",
                component: AttributeDefinitionListComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "create",
                component: AttributeDefinitionModifyCreateComponent,
                canActivate: [AuthGuard],


            },
            {
                path: "edit/:id",
                component: AttributeDefinitionModifyCreateComponent,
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
export class AttributeDefinitionRoutingModule { }

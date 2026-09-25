import { NgModule } from "@angular/core";
import { Routes, RouterModule } from "@angular/router";
import { AddEditBaseItemComponent } from "./base-item/add-edit/add-base-item.component";
import { BaseItemComponent } from "./base-item/base-item.component";
import { BasicInfoComponent } from "./basic-info.component";
import { AddEditBaseInfoComponent } from "./base-info/add/add-base-info.component";
import { BaseInfoComponent } from "./base-info/base-info.component";
import { AttributeDefinitionComponent } from "./attribute-definition/attribute-definition.component";
import { AttributeDefinitionListComponent } from "./attribute-definition/components/list/list.component";
const routes: Routes = [
  {
    path: "",
    component: BasicInfoComponent,
    children: [
      {
        path: "base-info",
        component: BaseInfoComponent,
      },
      {
        path: "base-info/:id/:systemId",
        component: AddEditBaseInfoComponent,
      },
      {
        path: "base-item",
        component: BaseItemComponent,
      },
      {
        path: "base-item/:baseInfoId",
        component: BaseItemComponent,
      },
      {
        path: "base-item/:baseInfoId/:operation/:baseItemId",
        component: AddEditBaseItemComponent,
      },
    ],
  },
  {
    path: "attribute-definition",
    loadChildren: () => import('./attribute-definition/attribute-definition.module')
    .then(m => m.AttributeDefinitionModule
    ),
  },
  {
    path: "**",
    redirectTo: "",
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BasicInfoRoutingModule { }

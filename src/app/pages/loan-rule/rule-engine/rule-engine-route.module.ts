import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Historic record identifiers belong to a different contract. Open the authorized list.
const routes: Routes = [
    { path: '', pathMatch: 'full', redirectTo: '/loan/configuration/loan-policies' },
    { path: '**', redirectTo: '/loan/configuration/loan-policies' },
];

@NgModule({imports: [RouterModule.forChild(routes)], exports: [RouterModule]})
export class RuleEngineRoutingModule {}

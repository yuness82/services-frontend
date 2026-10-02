import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@/@services/auth.guard';
import { EligibilityComponent } from './eligibility.component';

const routes: Routes = [
    {
        path: '',
        component: EligibilityComponent,
        canActivate: [AuthGuard],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class EligibilityRoutingModule {}

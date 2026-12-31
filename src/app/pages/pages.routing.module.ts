import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { PagesComponent } from './pages.component';
import { AuthComponent } from './auth/auth.component';
import { NotfoundComponent } from '@/demo/components/notfound/notfound.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { AuthGuard } from '@/@services/auth.guard';

const routes: Routes = [
    {
        path: '',
        component: PagesComponent,
        children: [
            { path: 'formula-evaluator', loadComponent: () => import('./formula-evaluator/formula-evaluator.component').then(m => m.FormulaEvaluatorComponent), canActivate: [AuthGuard] },
            { path: 'installment-suspensions', loadComponent: () => import('./installment-suspensions/installment-suspensions.component').then(m => m.InstallmentSuspensionsComponent), canActivate: [AuthGuard] },
            { path: 'loan-reports', loadComponent: () => import('./loan-reports/loan-reports.component').then(m => m.LoanReportsComponent), canActivate: [AuthGuard] },
            { path: 'events', loadComponent: () => import('./organizational-events/organizational-events.component').then(m => m.OrganizationalEventsComponent), canActivate: [AuthGuard] },
            { path: 'events/:tab', loadComponent: () => import('./organizational-events/organizational-events.component').then(m => m.OrganizationalEventsComponent), canActivate: [AuthGuard] },
            { path: 'assets', loadComponent: () => import('./organizational-assets/organizational-assets.component').then(m => m.OrganizationalAssetsComponent), canActivate: [AuthGuard] },
            { path: 'assets/:tab', loadComponent: () => import('./organizational-assets/organizational-assets.component').then(m => m.OrganizationalAssetsComponent), canActivate: [AuthGuard] },
            { path: 'housing', loadComponent: () => import('./organizational-housing/organizational-housing.component').then(m => m.OrganizationalHousingComponent), canActivate: [AuthGuard] },
            { path: 'housing/:tab', loadComponent: () => import('./organizational-housing/organizational-housing.component').then(m => m.OrganizationalHousingComponent), canActivate: [AuthGuard] },
            { path: 'loan-settings', loadComponent: () => import('./loan-settings/loan-settings.component').then(m => m.LoanSettingsComponent), canActivate: [AuthGuard] },
            {
                path: 'loan-calculator',
                loadComponent: () => import('./loan-calculator/loan-calculator.component').then(m => m.LoanCalculatorComponent),
                canActivate: [AuthGuard],
            },
            { path: 'recreation', loadComponent: () => import('./service-hub/recreation-placeholder.component').then(m => m.RecreationPlaceholderComponent), canActivate: [AuthGuard] },
            {
                path: '',
                pathMatch: 'full',
                redirectTo: '/hub',
            },

            {
                path: 'dashboard',
                pathMatch: 'full',
                redirectTo: '/hub',
            },

            {
                path: "basic-info",
                loadChildren: () => import("./basic-info/basic-info.module").then(
                    (m) => m.BasicInfoModule
                ),
            },

            {
                path: "loan",
                loadChildren: () =>
                    import('./loan/loan.module').then(module => module.LoanModule),
                canActivate: [AuthGuard],

            },


            {
                path: "formula-management",
                loadChildren: () =>
                    import('./formula-management/formula-management.module').then(module => module.FormulaManagementModule),
                canActivate: [AuthGuard],

            },

            {

                path: "loan-rule-engine",
                loadChildren: () =>
                    import('./loan-rule/loan-rule.module').then(module => module.LoanRuleModule),
                canActivate: [AuthGuard],

            },

            {
                path: "eligibility",
                loadChildren: () =>
                    import('./eligibility/eligibility.module').then((m) => m.EligibilityModule),
                canActivate: [AuthGuard],
            },

            {

                path: "account-heading",
                loadChildren: () =>
                    import('./account-heading/account-heading.module').then(module => module.AccountHeadingModule),
                canActivate: [AuthGuard],

            },
            {

                path: "loan-requests",
                loadChildren: () =>
                    import('./loan-requests/loan-requests.module').then(module => module.LoanRequestsModule),
                canActivate: [AuthGuard],

            },

            {

                path: "loan-payments",
                loadChildren: () =>
                    import('./loan-payments/loan-payments.module').then(module => module.LoanPaymentsModule),
                canActivate: [AuthGuard],

            },

            {

                path: "licensing",
                loadChildren: () =>
                    import('./licensing/licensing.module').then(module => module.LicensingModule),
                canActivate: [AuthGuard],

            },

            {

                path: "arrange-installment-period",
                loadChildren: () =>
                    import('./arrange-installment-period/arrange-installment-period.module').then(module => module.ArrangeInstallmentPeriodModule),
                canActivate: [AuthGuard],

            },

            {

                path: "installment",
                loadChildren: () =>
                    import('./installment/installment.module').then(module => module.InstallmentModule),
                canActivate: [AuthGuard],

            },

            {
                path: 'auth',
                component: AuthComponent,
            },
            // { path: 'notfound', component: NotfoundComponent },
            // { path: '**', redirectTo: '/notfound' },
        ],
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class PagesRoutingModule { }

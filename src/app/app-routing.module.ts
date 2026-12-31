import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AppLayoutComponent } from './layout/app.layout.component';
import { SigningOidcComponent } from './oidc-components/signing-oidc.component';
import { SignOutOidcComponent } from './oidc-components/signout-oidc.component';
import { AuthGuard } from './@services/auth.guard';

@NgModule({
    imports: [
        RouterModule.forRoot(
            [
                { path: 'signin-oidc', component: SigningOidcComponent},
                { path: 'signout-oidc', component: SignOutOidcComponent },
                {
                    path: 'hub',
                    loadComponent: () =>
                        import('./pages/service-hub/service-hub.component').then(
                            (m) => m.ServiceHubComponent
                        ),
                    canActivate: [AuthGuard],
                },
                {
                    path: 'personal-dashboard',
                    loadComponent: () =>
                        import('./pages/personal-dashboard/personal-dashboard.component').then(
                            (m) => m.PersonalDashboardComponent
                        ),
                    canActivate: [AuthGuard],
                },
                {
                    path: '',
                    pathMatch: 'full',
                    redirectTo: 'hub',
                },
                {
                    path: '',
                    component: AppLayoutComponent,

                    children: [
                        {
                            path: '',
                            loadChildren: () =>
                            import('./pages/pages.module').then(
                                (m) => m.PagesModule
                                ),
                                // canActivateChild: [RouterGuard],
                        },
                    ],
                    
                },
                {path:'**',redirectTo:''}
                
            ],
            {
                scrollPositionRestoration: 'enabled',
                anchorScrolling: 'enabled',
                onSameUrlNavigation: 'reload',
            }
        ),
    ],
    exports: [RouterModule],
})
export class AppRoutingModule {}

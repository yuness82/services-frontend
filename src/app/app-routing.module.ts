import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AppLayoutComponent } from './layout/app.layout.component';
import { SigningOidcComponent } from './oidc-components/signing-oidc.component';
import { SignOutOidcComponent } from './oidc-components/signout-oidc.component';

@NgModule({
    imports: [
        RouterModule.forRoot(
            [
                { path: 'signin-oidc', component: SigningOidcComponent},
                { path: 'signout-oidc', component: SignOutOidcComponent },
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

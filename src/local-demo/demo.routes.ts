import { protectEdits } from '../app/foundation/ui/unsaved-changes';
import { inject, Component } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { DemoSession } from './demo-session';
const guard: CanActivateFn = async (_r, state) => {
    const session = inject(DemoSession),
        router = inject(Router);
    await session.refresh();
    return session.allowed(state.url.split('?')[0]) || router.parseUrl('/');
};
@Component({
    standalone: true,
    template:
        '<p class="security-notice">برای شروع، یک هویت مصنوعی دمو را از نوار بالا انتخاب کنید. انتخاب نقش فقط در این محیط محلی فعال است.</p>',
})
export class DemoWelcome {}
export const demoRoutes: Routes = [
    { path: '', pathMatch: 'full', component: DemoWelcome },
    { path: 'demo-switch', component: DemoWelcome },
    {
        path: 'dashboard',
        loadComponent: () => import('../app/pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
        canActivate: [guard], canDeactivate: [protectEdits],
    },
    {
        path: 'loan/applications/new-draft',
        loadComponent: () =>
            import('../app/pages/application-drafts/create-draft.component').then((m) => m.CreateDraftComponent),
        canActivate: [guard], canDeactivate: [protectEdits],
    },
    {
        path: 'loan/applications/drafts',
        loadComponent: () =>
            import('../app/pages/application-drafts/my-drafts.component').then((m) => m.MyDraftsComponent),
        canActivate: [guard], canDeactivate: [protectEdits],
    },
    {
        path: 'loan/applications/drafts/:id',
        loadComponent: () =>
            import('../app/pages/application-drafts/application-draft.component').then(
                (m) => m.ApplicationDraftComponent,
            ),
        canActivate: [guard], canDeactivate: [protectEdits],
    },
    {
        path: 'loan/applications/guarantees',
        loadComponent: () =>
            import('../app/pages/application-journey/journey.component').then((m) => m.JourneyComponent),
        data: { audience: 'guarantor' },
        canActivate: [guard], canDeactivate: [protectEdits],
    },
    {
        path: 'loan/applications/manager',
        loadComponent: () =>
            import('../app/pages/application-journey/journey.component').then((m) => m.JourneyComponent),
        data: { audience: 'manager' },
        canActivate: [guard], canDeactivate: [protectEdits],
    },
    {
        path: 'loan/applications/readiness',
        loadComponent: () =>
            import('../app/pages/application-assessment/assessment.component').then((m) => m.AssessmentComponent),
        canActivate: [guard], canDeactivate: [protectEdits],
    },
    {
        path: 'loan/applications/evidence',
        loadComponent: () =>
            import('../app/pages/application-evidence/evidence.component').then((m) => m.EvidenceComponent),
        canActivate: [guard], canDeactivate: [protectEdits],
    },
    {
        path: 'loan/applications/collateral',
        loadComponent: () => import('../app/pages/collateral/collateral.component').then((m) => m.CollateralComponent),
        canActivate: [guard], canDeactivate: [protectEdits],
    },
    {
        path: 'loan/applications',
        loadComponent: () =>
            import('../app/pages/application-journey/journey.component').then((m) => m.JourneyComponent),
        canActivate: [guard], canDeactivate: [protectEdits],
    },
    {
        path: 'loan/configuration/loan-groups',
        loadComponent: () => import('../app/pages/loan-catalog/catalog.component').then((m) => m.CatalogComponent),
        data: { catalogKind: 'groups' },
        canActivate: [guard], canDeactivate: [protectEdits],
    },
    {
        path: 'loan/configuration/loan-types',
        loadComponent: () => import('../app/pages/loan-catalog/catalog.component').then((m) => m.CatalogComponent),
        data: { catalogKind: 'types' },
        canActivate: [guard], canDeactivate: [protectEdits],
    },
    {
        path: 'loan/configuration/loan-policies',
        loadComponent: () => import('../app/pages/loan-policies/policy.component').then((m) => m.PolicyComponent),
        canActivate: [guard], canDeactivate: [protectEdits],
    },
    {
        path: 'loan/configuration/loan-policies/:id/review',
        loadComponent: () =>
            import('../app/pages/loan-policies/policy-review.component').then((m) => m.PolicyReviewComponent),
        canActivate: [guard], canDeactivate: [protectEdits],
    },
    {
        path: 'loan/configuration/formula-definitions',
        loadComponent: () =>
            import('../app/pages/versioned-formulas/formula.component').then((m) => m.FormulaComponent),
        canActivate: [guard], canDeactivate: [protectEdits],
    },
    {
        path: 'loan/configuration/review-cases',
        loadComponent: () => import('../app/pages/review-workflow/review.component').then((m) => m.ReviewComponent),
        canActivate: [guard], canDeactivate: [protectEdits],
    },
    { path: '**', redirectTo: '' },
];

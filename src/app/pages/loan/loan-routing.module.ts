import { protectEdits } from '../../foundation/ui/unsaved-changes';
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { LoanInfoListComponent } from "./loan-info/component/list/list.component";
import { NonPaymentListComponent } from "./non-payment/components/list/list.component";
import { NonPaymentModifyCreateComponent } from "./non-payment/components/modify-create/modify-create.component";
import { AuthGuard } from "@/@services/auth.guard";
const routes: Routes = [
  {path:'configuration/workflow-templates',loadComponent:()=>import('../workflow-templates/workflow.component').then(m=>m.WorkflowComponent),canActivate:[AuthGuard],canDeactivate:[(component:{canLeave():boolean|Promise<boolean>})=>component.canLeave()]},
  {path:'configuration/workflow-posts',loadComponent:()=>import('../workflow-templates/organization-posts.component').then(m=>m.OrganizationPostsComponent),canActivate:[AuthGuard]},
  {path:'configuration/debt-codes',loadComponent:()=>import('../loan-catalog/debt-codes.component').then(m=>m.DebtCodesComponent),canActivate:[AuthGuard]},
  {path:'applications/guarantees',loadComponent:()=>import('../application-journey/journey.component').then(m=>m.JourneyComponent),data:{audience:'guarantor'},canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'applications/technical-review',loadComponent:()=>import('../application-journey/journey.component').then(m=>m.JourneyComponent),data:{audience:'administrator'},canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'applications/approvals',loadComponent:()=>import('../application-journey/organization-inbox.component').then(m=>m.OrganizationInboxComponent),canActivate:[AuthGuard]},
  {path:'applications/manager',loadComponent:()=>import('../application-journey/journey.component').then(m=>m.JourneyComponent),data:{audience:'manager'},canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'applications/drafts',loadComponent:()=>import('../application-drafts/my-drafts.component').then(m=>m.MyDraftsComponent),canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'applications/collateral',loadComponent:()=>import('../collateral/collateral.component').then(m=>m.CollateralComponent),canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'applications/evidence',loadComponent:()=>import('../application-evidence/evidence.component').then(m=>m.EvidenceComponent),canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'applications/readiness',loadComponent:()=>import('../application-assessment/assessment.component').then(m=>m.AssessmentComponent),canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'applications/new-draft',loadComponent:()=>import('../application-drafts/create-draft.component').then(m=>m.CreateDraftComponent),canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'applications/new',loadComponent:()=>import('../application-drafts/create-draft.component').then(m=>m.CreateDraftComponent),canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'applications/drafts/:id',loadComponent:()=>import('../application-drafts/application-draft.component').then(m=>m.ApplicationDraftComponent),canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'my-applications/:id',loadComponent:()=>import('../application-drafts/application-draft.component').then(m=>m.ApplicationDraftComponent),canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'my-applications',loadComponent:()=>import('../application-drafts/my-drafts.component').then(m=>m.MyDraftsComponent),canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'applications/:id/review',loadComponent:()=>import('../application-journey/journey.component').then(m=>m.JourneyComponent),canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'applications/:id/documents',loadComponent:()=>import('../application-evidence/evidence.component').then(m=>m.EvidenceComponent),canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'applications/:id',loadComponent:()=>import('../application-journey/journey.component').then(m=>m.JourneyComponent),canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'applications',loadComponent:()=>import('../application-journey/journey.component').then(m=>m.JourneyComponent),canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'dashboard',loadComponent:()=>import('../loan-portal/portal.component').then(m=>m.PortalComponent),canActivate:[AuthGuard]},
  {path:'management-dashboard',loadComponent:()=>import('../loan-management-dashboard/management-dashboard.component').then(m=>m.ManagementDashboardComponent),canActivate:[AuthGuard]},
  {path:'unit-applications',loadComponent:()=>import('../loan-special-workflows/unit-representative-application.component').then(m=>m.UnitRepresentativeApplicationComponent),canActivate:[AuthGuard]},
  {path:'central-directives',loadComponent:()=>import('../loan-special-workflows/central-special-directive.component').then(m=>m.CentralSpecialDirectiveComponent),canActivate:[AuthGuard]},
  {path:'budget-selection',loadComponent:()=>import('../loan-special-workflows/budget-selection-dashboard.component').then(m=>m.BudgetSelectionDashboardComponent),canActivate:[AuthGuard]},
  {path:'budget-selection/:tab',loadComponent:()=>import('../loan-special-workflows/budget-selection-dashboard.component').then(m=>m.BudgetSelectionDashboardComponent),canActivate:[AuthGuard]},
  {path:'accounting-budget',loadComponent:()=>import('../accounting-budget/funding-sources.component').then(m=>m.FundingSourcesComponent),canActivate:[AuthGuard]},
  {path:'accounting-budget/funding',loadComponent:()=>import('../accounting-budget/funding-sources.component').then(m=>m.FundingSourcesComponent),canActivate:[AuthGuard]},
  {path:'accounting-budget/funding/:tab',loadComponent:()=>import('../accounting-budget/funding-sources.component').then(m=>m.FundingSourcesComponent),canActivate:[AuthGuard]},
  {path:'accounting-budget/:tab',loadComponent:()=>import('../accounting-budget/accounting-budget.component').then(m=>m.AccountingBudgetComponent),canActivate:[AuthGuard]},
  {path:'configuration/review-cases',loadComponent:()=>import('../review-workflow/review.component').then(m=>m.ReviewComponent),canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'configuration/formula-definitions',loadComponent:()=>import('../versioned-formulas/formula.component').then(m=>m.FormulaComponent),canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'configuration/formula-variables',loadComponent:()=>import('../versioned-formulas/formula-variables-page.component').then(m=>m.FormulaVariablesPageComponent),canActivate:[AuthGuard]},
  {path:'configuration/scoring',loadComponent:()=>import('../loan-scoring/scoring.component').then(m=>m.ScoringComponent),canActivate:[AuthGuard]},
  {path:'configuration/scoring/:tab',loadComponent:()=>import('../loan-scoring/scoring.component').then(m=>m.ScoringComponent),canActivate:[AuthGuard]},
  {path:'configuration/loan-policies/:id/review',loadComponent:()=>import('../loan-policies/policy-review.component').then(m=>m.PolicyReviewComponent),canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'configuration/loan-policies',loadComponent:()=>import('../loan-policies/policy.component').then(m=>m.PolicyComponent),canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'configuration/loan-groups',loadComponent:()=>import('../loan-catalog/catalog.component').then(m=>m.CatalogComponent),data:{catalogKind:'groups'},canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {path:'configuration/loan-types',loadComponent:()=>import('../loan-catalog/catalog.component').then(m=>m.CatalogComponent),data:{catalogKind:'types'},canActivate:[AuthGuard],canDeactivate:[protectEdits]},
  {

    path: 'loan-info',

    loadChildren: () => import('./loan-info/loan-info.module')
      .then(m => m.LoanInfoModule
      ),
    canActivate: [AuthGuard],

  },
  {

    path: 'non-payment',

    loadChildren: () => import('./non-payment/non-payment.module')
      .then(m => m.NonPaymentModule
      ),
    canActivate: [AuthGuard],

  },

  { path: '**', redirectTo: '' },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LoanRoutingModule { }

import { Routes } from '@angular/router';
import { protectEdits } from '../ui/unsaved-changes';
/** Isolated previews, never an auth bypass for existing pages. */
export function developmentRoutes(production: boolean): Routes {
  return production ? [] : [
    { path: 'development/catalog', loadComponent: () => import('./catalog-preview.component').then(m => m.CatalogPreviewComponent) },
    { path: 'development/loan-groups', loadChildren: () => import('../../pages/loan-groups/loan-groups-preview.routes').then(m => m.LOAN_GROUPS_PREVIEW_ROUTES) },
    { path: 'development/application-drafts', loadComponent: () => import('../../pages/application-drafts/my-drafts.component').then(m => m.MyDraftsComponent) },
    { path: 'development/application-drafts/new', canDeactivate:[protectEdits], loadComponent: () => import('../../pages/application-drafts/create-draft.component').then(m => m.CreateDraftComponent) },
    { path: 'development/application-drafts/:id', canDeactivate:[protectEdits], loadComponent: () => import('../../pages/application-drafts/application-draft.component').then(m => m.ApplicationDraftComponent) },
  ];
}

import { Routes } from '@angular/router';
/** A separate no-data preview, never an auth bypass for existing pages. */
export function developmentRoutes(production: boolean): Routes {
  return production ? [] : [{ path: 'development/catalog', loadComponent: () => import('./catalog-preview.component').then(m => m.CatalogPreviewComponent) }];
}

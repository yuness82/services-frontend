import { MenuItem } from 'primeng/api';
import catalog from './menu-page-catalog.json';

export const LOAN_MENU_CATALOG = catalog;
/** Compatibility links only. Never derive permissions from this map or bypass route guards. */
export const EXISTING_PAGE_ROUTES: Readonly<Record<string,string>> = {
  'loan.page.worklist': '/dashboard',
  'loan.page.applications': '/loan-requests',
  'loan.page.disbursements': '/loan-payments',
  'loan.page.schedules': '/installment',
  'loan.page.loan-groups': '/loan/configuration/loan-groups',
  'loan.page.loan-types': '/loan/configuration/loan-types',
  'loan.page.loan-rules': '/loan/configuration/loan-policies',
  'loan.page.formulas': '/loan/configuration/formula-definitions',
  'loan.page.headings': '/account-heading',
  'loan.page.business-authorizations': '/licensing',
  'loan.page.loan-calculator': '/loan-calculator',
  'loan.page.suspensions': '/installment-suspensions',
  'loan.page.reports': '/loan-reports',
  'loan.page.settings': '/loan-settings',
};
export function developmentNavigation(production: boolean): MenuItem[] {
  if (production) return []; // Never a production fallback when central IAM is unavailable.
  return LOAN_MENU_CATALOG.entries.filter(e => e.classification === 'MENU')
    .sort((a,b) => a.display_order-b.display_order).map(parent => ({
      id: parent.stable_id, label: parent.title_fa,
      items: LOAN_MENU_CATALOG.entries.filter(e => e.parent_menu_id === parent.stable_id)
        .sort((a,b) => a.display_order-b.display_order).map(page => ({
          id: page.stable_id,
          label: page.title_fa + (EXISTING_PAGE_ROUTES[page.stable_id] ? '' : ' — در برنامه توسعه'),
          routerLink: EXISTING_PAGE_ROUTES[page.stable_id] ? [EXISTING_PAGE_ROUTES[page.stable_id]] : undefined,
          disabled: !EXISTING_PAGE_ROUTES[page.stable_id],
        })),
    }));
}

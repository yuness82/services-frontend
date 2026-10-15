import { Routes } from '@angular/router';
import { of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoanGroupsComponent } from './loan-groups.component';
import { LOAN_GROUPS_DATA, LoanGroupsDataSource, unavailableLoanGroups } from './loan-groups.data';

/** Explicit development preview only; never a fallback for a failed real request. */
export function loanGroupsPreviewData(production: boolean): LoanGroupsDataSource {
  if (production) return unavailableLoanGroups;
  return { read: () => of([
    { code: 'DEMO-01', title: 'گروه نمایشی یک', isActive: true },
    { code: 'DEMO-02', title: 'گروه نمایشی دو', isActive: false },
  ]) };
}

export const LOAN_GROUPS_PREVIEW_ROUTES: Routes = [{
  path: '', component: LoanGroupsComponent,
  providers: [{ provide: LOAN_GROUPS_DATA, useFactory: () => loanGroupsPreviewData(environment.production) }],
}];

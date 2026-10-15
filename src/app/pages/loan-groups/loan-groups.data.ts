import { InjectionToken } from '@angular/core';
import { Observable, throwError } from 'rxjs';

/** Presentation data only; no backend DTO or IAM contract is implied. */
export interface LoanGroup {
  readonly code: string;
  readonly title: string;
  readonly isActive: boolean;
}

export interface LoanGroupsDataSource {
  read(): Observable<readonly LoanGroup[]>;
}

export const unavailableLoanGroups: LoanGroupsDataSource = {
  read: () => throwError(() => new Error('Loan groups integration is unavailable')),
};

/** Fail closed until a real data integration is separately approved. */
export const LOAN_GROUPS_DATA = new InjectionToken<LoanGroupsDataSource>('LoanGroupsData', {
  providedIn: 'root', factory: () => unavailableLoanGroups,
});

import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
/** Display-only projection. Never an authorization or eligibility decision. */
export interface PersonnelProfile {
    personRef: string;
    fullName: string;
    regionRef: string;
    regionTitle?: string;
    unitTitle: string;
    positionTitle?: string;
    employmentStatus: string;
    personnelNumber?: string;
}
export interface ApplicationPeople {
    managerReviewChanged?: boolean;
    employee: PersonnelProfile;
    beneficiary: PersonnelProfile | null;
    manager?: { personRef: string; fullName: string } | null;
    guarantors: Record<string, string>;
    synthetic: boolean;
}
export interface PersonnelPresentation {
    own(): Observable<ApplicationPeople | null>;
    application(id: string): Observable<ApplicationPeople>;
    candidates(): Observable<{ reference: string; label: string; unit: string }[]>;
}
export const PERSONNEL_PRESENTATION = new InjectionToken<PersonnelPresentation>('PERSONNEL_PRESENTATION');
/** Labels for the already documented synthetic region identifiers; never an authorization mapping. */
export const personnelRegionLabel = (value: string) =>
    ({ 'DEMO-NORTH': 'منطقه شمال', 'DEMO-SOUTH': 'منطقه جنوب' } as Record<string,string>)[value] ?? 'عنوان منطقه دریافت نشده';
export const friendlyLoanTitle = (title: string | undefined) =>
    title?.replace(/؛\s*صرفاً نمونه دمو$/, '') || 'درخواست وام';

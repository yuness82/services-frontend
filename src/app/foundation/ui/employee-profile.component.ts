import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { ApplicationPeople } from './personnel-presentation';
@Component({
    standalone: true,
    selector: 'loan-employee-profile',
    imports: [CommonModule],
    template: ` <section class="personnel-card" *ngIf="people as p" aria-label="اطلاعات پرسنلی">
        <div class="personnel-avatar" aria-hidden="true"><i class="pi pi-user"></i></div>
        <div class="personnel-main">
            <small>{{ context ? 'اطلاعات متقاضی' : p.beneficiary ? 'کارمند مرتبط با درخواست' : 'خوش آمدید' }}</small>
            <h2>{{ p.employee.fullName }}</h2>
            <p>{{ p.employee.positionTitle || 'اطلاعات مرتبط با پرونده' }} · {{ p.employee.unitTitle }}</p>
            <div class="personnel-facts">
                <span
                    ><i class="pi pi-map-marker" aria-hidden="true"></i>
                    {{ p.employee.regionTitle || region(p.employee.regionRef) }}</span
                ><span>{{ status(p.employee.employmentStatus) }}</span
                ><span *ngIf="p.employee.personnelNumber"
                    >شماره پرسنلی: <bdi>{{ p.employee.personnelNumber }}</bdi></span
                ><span *ngIf="p.manager">مدیر مستقیم: {{ p.manager.fullName }}</span>
            </div>
            <p *ngIf="p.beneficiary" class="beneficiary-note">
                ذی‌نفع این درخواست: <strong>{{ p.beneficiary.fullName }}</strong
                >؛ هویت او مستقل از کارمند نگهداری می‌شود.
            </p>
        </div>
        <span *ngIf="p.synthetic" class="personnel-demo">مشخصات ساختگی برای دمو</span>
    </section>`,
    styles: [
        `
            :host {
                display: block;
            }
            .personnel-card {
                display: flex;
                align-items: flex-start;
                gap: 1rem;
                background: var(--loan-surface);
                border: 1px solid var(--loan-line);
                border-radius: 12px;
                padding: 1.2rem;
                margin-block: 0 1.2rem;
                flex-wrap: wrap;
            }
            .personnel-avatar {
                background: var(--loan-subtle);
                color: var(--loan-primary);
                border-radius: 50%;
                width: 3rem;
                height: 3rem;
                display: grid;
                place-items: center;
                font-size: 1.3rem;
            }
            .personnel-main {
                flex: 1;
                min-width: 12rem;
            }
            h2 {
                font-size: 1.3rem;
                margin: 0.2rem 0 0.5rem;
            }
            p {
                margin: 0.25rem 0;
                color: var(--loan-muted);
                line-height: 1.8;
            }
            .personnel-facts {
                display: flex;
                gap: 0.5rem 1.2rem;
                flex-wrap: wrap;
                margin-top: 0.5rem;
                font-size: 0.9rem;
            }
            .personnel-demo {
                font-size: 0.75rem;
                color: var(--loan-muted);
            }
            .beneficiary-note {
                border-inline-start: 3px solid var(--loan-primary);
                padding-inline-start: 0.7rem;
                margin-top: 0.8rem;
            }
            @media (max-width: 600px) {
                .personnel-card {
                    padding: 1rem;
                    gap: 0.65rem;
                }
                .personnel-demo {
                    width: 100%;
                }
                .personnel-facts {
                    flex-direction: column;
                    gap: 0.3rem;
                }
            }
        `,
    ],
})
export class EmployeeProfileComponent {
    @Input() people: ApplicationPeople | null = null;
    @Input() context = false;
    status(value: string) {
        return (
            (
                { EMPLOYED: 'شاغل', RETIRED: 'بازنشسته', BENEFICIARY: 'مستمری‌بگیر', DEPENDENT: 'وابسته' } as Record<
                    string,
                    string
                >
            )[value] ?? 'وضعیت استخدامی دریافت‌شده'
        );
    }
    region(value: string) {
        return (
            ({ 'DEMO-NORTH': 'منطقه شمال', 'DEMO-SOUTH': 'منطقه جنوب' } as Record<string, string>)[value] ??
            'منطقه ثبت‌شده'
        );
    }
}

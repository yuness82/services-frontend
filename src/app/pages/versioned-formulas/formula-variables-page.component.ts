import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { LoanAdministrationNavComponent } from '../../shared/loan-administration-nav.component';
import { FormulaVariablesComponent } from './formula-variables.component';

@Component({
    standalone: true,
    imports: [CommonModule, PageFrameComponent, LoanAdministrationNavComponent, FormulaVariablesComponent],
    template: `
        <loan-page-frame
            title="مدیریت متغیرها"
            description="متغیرهای مورد استفاده در فرمول‌های نسخه‌دار را تعریف، ویرایش و مدیریت کنید."
        >
            <div dir="rtl" class="admin-workspace formula-workspace">
                <loan-administration-nav></loan-administration-nav>
                <loan-formula-variables></loan-formula-variables>
            </div>
        </loan-page-frame>
    `,
    styleUrls: [
        '../../foundation/ui/application-workspace.scss',
        '../../foundation/ui/admin-workspace.scss',
        './formula-workspace.scss',
    ],
})
export class FormulaVariablesPageComponent {}

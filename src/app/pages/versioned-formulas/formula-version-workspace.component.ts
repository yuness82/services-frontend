import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { FormulaComponent } from './formula.component';
import { PersianTimestampPipe } from '../../foundation/ui/persian-presentation';
@Component({
    selector: 'loan-formula-version-workspace',
    standalone: true,
    imports: [CommonModule, FormsModule, PersianTimestampPipe],
    templateUrl: './formula-version-workspace.component.html',
    styleUrls: ['../../foundation/ui/admin-workspace.scss', './formula-workspace.scss'],
})
export class FormulaVersionWorkspaceComponent {
    @Input() workspace!: FormulaComponent;
    get w() {
        return this.workspace;
    }
}

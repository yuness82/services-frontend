import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { FormulaComponent } from './formula.component';
import { PersianTimestampPipe } from '../../foundation/ui/persian-presentation';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
@Component({
    selector: 'loan-formula-version-workspace',
    standalone: true,
    imports: [ReferenceUiModule, CommonModule, FormsModule, PersianTimestampPipe],
    templateUrl: './formula-version-workspace.component.html',
    styleUrls: ['../../foundation/ui/admin-workspace.scss', './formula-workspace.scss'],
})
export class FormulaVersionWorkspaceComponent {
    get comparisonChoices() { return [{value:'',label:'انتخاب کنید'},...this.w.referenceVersions.map(v=>({value:this.w.key(v),label:this.w.versionLabel(v)}))]; }
    @Input() workspace!: FormulaComponent;
    get w() {
        return this.workspace;
    }
}

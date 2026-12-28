import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { FormulaNode, FormulaVariable, FormulaVersion } from './formula.client';
import { VariableExplorerComponent } from './variable-explorer.component';
import { operatorLabels, unitLabel, decimalInputValid, readableExpression } from './formula-presentation';
import { FormulaReferenceSelectorComponent } from './formula-reference-selector.component';
export const literal = (): FormulaNode => ({ kind: 'literal', type: 'decimal', unit: 'scalar', value: '0' });
@Component({
    selector: 'loan-expression-editor',
    standalone: true,
    imports: [ReferenceUiModule, CommonModule, FormsModule, VariableExplorerComponent, FormulaReferenceSelectorComponent],
    templateUrl: './expression-editor.component.html',
    styles: [
        `
            :host {
                display: block;
                min-width: 0;
            }
            fieldset {
                border: 1px solid var(--loan-line);
                border-radius: 0.6rem;
                margin-block: 0.75rem;
                padding: 1rem;
                min-width: 0;
                background: var(--loan-surface);
            }
            legend {
                font-weight: 700;
                padding-inline: 0.4rem;
            }
            label {
                display: block;
                margin-block: 0.5rem;
            }
            input,
            select {
                max-width: 100%;
                width: 100%;
            }
            .operands {
                display: grid;
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 0.7rem;
            }
            button {
                margin: 0.3rem;
            }
            p {
                line-height: 1.8;
            }
            .invalid {
                color: var(--loan-danger, #a32828);
            }
            @media (max-width: 760px) {
                .operands {
                    grid-template-columns: 1fr;
                }
            }
        `,
    ],
})
export class ExpressionEditorComponent {
    readonly nodeKindChoices = [
        { value: 'literal', label: 'عدد یا مقدار ثابت' },
        { value: 'variable', label: 'انتخاب متغیر (حقوق، سابقه و...)' },
        { value: 'binary', label: 'محاسبه دو بخش (+ − × ÷)' },
        { value: 'function', label: 'تابع ریاضی (قدر مطلق، کمینه، بیشینه)' },
        { value: 'if', label: 'شرط (اگر ... آنگاه ... وگرنه ...)' },
        { value: 'formula', label: 'استفاده از فرمول دیگر' },
    ];
    readonly literalUnitChoices = [
        { value: 'scalar', label: 'عدد بدون واحد' },
        { value: 'count', label: 'تعداد' },
        { value: 'money:unspecified', label: 'مبلغ' },
        { value: 'rate:unspecified', label: 'نرخ' },
        { value: 'duration:unspecified', label: 'مدت' },
    ];
    readonly booleanChoices = [{value:true,label:'درست'},{value:false,label:'نادرست'}];
    readonly functionChoices = [{value:'abs',label:'قدر مطلق'},{value:'min',label:'کمینه'},{value:'max',label:'بیشینه'}];
    get operatorChoices() { return this.operators.map(value=>({value,label:this.labels[value]})); }
    @Input() node: FormulaNode = literal();
    @Input() variables: FormulaVariable[] = [];
    @Input() versions: FormulaVersion[] = [];
    @Input() depth = 0;
    @Input() disabled = false;
    @Input() context = 'عبارت اصلی';
    @Output() changed = new EventEmitter<void>();
    @Output() snapshot = new EventEmitter<FormulaVersion>();
    labels = operatorLabels;
    unit = unitLabel;
    validDecimal = decimalInputValid;
    exploring = false;
    @Input() categories: { id: string; label: string }[] = [];
    operators = ['+', '-', '*', '/', '^', '<', '>', '=', '<=', '>='];
    replace(next: FormulaNode) {
        if (this.disabled) return;
        Object.keys(this.node).forEach((k) => delete (this.node as any)[k]);
        Object.assign(this.node, next);
        this.changed.emit();
    }
    change(kind: string) {
        const next: any =
            kind === 'variable'
                ? { kind, id: '' }
                : kind === 'formula'
                  ? { kind, id: '', revision: '1' }
                  : kind === 'binary'
                    ? { kind, op: '+', left: literal(), right: literal() }
                    : kind === 'function'
                      ? { kind, name: 'abs', args: [literal()] }
                      : kind === 'if'
                        ? {
                              kind,
                              condition: { kind: 'binary', op: '=', left: literal(), right: literal() },
                              then: literal(),
                              else: literal(),
                          }
                        : literal();
        this.replace(next);
        this.exploring = kind === 'variable';
    }
    insert(v: FormulaVariable) {
        this.replace({ kind: 'variable', id: v.id });
        this.exploring = false;
    }
    wrap() {
        this.replace({ kind: 'binary', op: '+', left: JSON.parse(JSON.stringify(this.node)), right: literal() });
    }
    unwrap() {
        if (this.node.kind !== 'binary') return;
        this.replace(JSON.parse(JSON.stringify(this.node.left)));
    }
    variableName(id: string) {
        return this.variables.find((v) => v.id === id)?.label ?? 'متغیر انتخاب نشده';
    }
    referenceLabel(v: FormulaVersion) {
        return `نسخه ${v.version} · ${readableExpression(v.definition.expression, this.variables, this.versions).slice(0, 80)} · ${unitLabel(v.definition.result.unit)}`;
    }
    booleanConstant() {
        this.replace({ kind: 'literal', type: 'boolean', unit: 'boolean', value: false });
    }
    pin(n: { id: string; revision: string }) {
        n.revision = this.versions.find((v) => v.id === n.id)?.revision ?? '1';
    }
    functionArgs(n: { name: string; args: FormulaNode[] }) {
        n.args = n.name === 'abs' ? [n.args[0] ?? literal()] : [n.args[0] ?? literal(), n.args[1] ?? literal()];
    }
}

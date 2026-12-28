import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { FormulaNode, FormulaVariable } from './formula.client';
import { decimalInputValid, operatorLabels, unitLabel } from './formula-presentation';
import { VariableExplorerComponent } from './variable-explorer.component';

export type FormulaToken =
    | { kind: 'variable'; id: string; label: string }
    | { kind: 'literal'; value: string; unit: string }
    | { kind: 'op'; op: '+' | '-' | '*' | '/' | '^' | '<' | '>' | '=' | '<=' | '>=' }
    | { kind: 'paren'; value: '(' | ')' };

const COMPARE_OPS = new Set(['<', '>', '=', '<=', '>=']);
const ADD_OPS = new Set(['+', '-']);
const MUL_OPS = new Set(['*', '/']);

export function tokensToAst(tokens: FormulaToken[]): { node: FormulaNode | null; error: string } {
    if (!tokens.length) return { node: null, error: 'فرمول خالی است؛ متغیر یا عدد اضافه کنید.' };
    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    function parseComparison(): FormulaNode | null {
        let left = parseAddSub();
        if (!left) return null;
        while (peek()?.kind === 'op' && COMPARE_OPS.has((peek() as any).op)) {
            const op = (consume() as any).op;
            const right = parseAddSub();
            if (!right) return null;
            left = { kind: 'binary', op, left, right };
        }
        return left;
    }

    function parseAddSub(): FormulaNode | null {
        let left = parseMulDiv();
        if (!left) return null;
        while (peek()?.kind === 'op' && ADD_OPS.has((peek() as any).op)) {
            const op = (consume() as any).op;
            const right = parseMulDiv();
            if (!right) return null;
            left = { kind: 'binary', op, left, right };
        }
        return left;
    }

    function parseMulDiv(): FormulaNode | null {
        let left = parsePower();
        if (!left) return null;
        while (peek()?.kind === 'op' && MUL_OPS.has((peek() as any).op)) {
            const op = (consume() as any).op;
            const right = parsePower();
            if (!right) return null;
            left = { kind: 'binary', op, left, right };
        }
        return left;
    }

    function parsePower(): FormulaNode | null {
        const left = parsePrimary();
        if (!left) return null;
        if (peek()?.kind === 'op' && (peek() as any).op === '^') {
            consume();
            const right = parsePower();
            if (!right) return null;
            return { kind: 'binary', op: '^', left, right };
        }
        return left;
    }

    function parsePrimary(): FormulaNode | null {
        const t = peek();
        if (!t) return null;
        if (t.kind === 'paren' && t.value === '(') {
            consume();
            const inner = parseComparison();
            if (!inner) return null;
            const close = peek();
            if (!close || close.kind !== 'paren' || close.value !== ')') return null;
            consume();
            return inner;
        }
        if (t.kind === 'variable') {
            consume();
            return { kind: 'variable', id: t.id };
        }
        if (t.kind === 'literal') {
            consume();
            return { kind: 'literal', type: 'decimal', unit: t.unit || 'scalar', value: t.value };
        }
        return null;
    }

    const node = parseComparison();
    if (!node || pos !== tokens.length) {
        return { node: null, error: 'ساختار فرمول کامل یا صحیح نیست؛ ترتیب عملگرها و پرانتزها را بررسی کنید.' };
    }
    return { node, error: '' };
}

export function astToTokens(node: FormulaNode | undefined, variables: FormulaVariable[]): FormulaToken[] | null {
    if (!node) return [];
    const n: any = node;
    if (n.kind === 'literal' && n.type === 'decimal') {
        return [{ kind: 'literal', value: String(n.value ?? '0'), unit: n.unit || 'scalar' }];
    }
    if (n.kind === 'variable') {
        const label = variables.find((v) => v.id === n.id)?.label ?? n.id;
        return [{ kind: 'variable', id: n.id, label }];
    }
    if (n.kind === 'binary') {
        const left = astToTokens(n.left, variables);
        const right = astToTokens(n.right, variables);
        if (!left || !right) return null;
        const wrapLeft =
            n.left?.kind === 'binary' &&
            ((MUL_OPS.has(n.op) && ADD_OPS.has(n.left.op)) || (n.op === '^' && n.left.op !== '^'));
        const wrapRight =
            n.right?.kind === 'binary' &&
            ((MUL_OPS.has(n.op) && ADD_OPS.has(n.right.op)) || n.op === '-' || n.op === '/' || n.op === '^');
        return [
            ...(wrapLeft ? ([{ kind: 'paren', value: '(' }] as FormulaToken[]) : []),
            ...left,
            ...(wrapLeft ? ([{ kind: 'paren', value: ')' }] as FormulaToken[]) : []),
            { kind: 'op', op: n.op },
            ...(wrapRight ? ([{ kind: 'paren', value: '(' }] as FormulaToken[]) : []),
            ...right,
            ...(wrapRight ? ([{ kind: 'paren', value: ')' }] as FormulaToken[]) : []),
        ];
    }
    return null;
}

export function inferAstUnit(node: FormulaNode | undefined, variables: FormulaVariable[]): string | null {
    return validateAstUnits(node, variables).unit;
}

export function validateAstUnits(
    node: FormulaNode | undefined,
    variables: FormulaVariable[],
): { unit: string | null; error: string } {
    if (!node) return { unit: null, error: '' };
    const n: any = node;
    if (n.kind === 'literal') return { unit: n.unit || 'scalar', error: '' };
    if (n.kind === 'variable') {
        const v = variables.find((x) => x.id === n.id);
        return { unit: v?.unit ?? null, error: '' };
    }
    if (n.kind === 'binary') {
        const a = validateAstUnits(n.left, variables);
        if (a.error) return a;
        const b = validateAstUnits(n.right, variables);
        if (b.error) return b;
        if (!a.unit || !b.unit) return { unit: null, error: '' };
        if (['+', '-', '<', '>', '=', '<=', '>='].includes(n.op)) {
            if (a.unit !== b.unit) {
                return {
                    unit: null,
                    error: `واحد «${unitLabel(a.unit)}» و «${unitLabel(b.unit)}» با هم سازگار نیستند؛ جمع، تفریق و مقایسه فقط بین مقادیر هم‌واحد مجاز است.`,
                };
            }
            return { unit: ['+', '-'].includes(n.op) ? a.unit : 'boolean', error: '' };
        }
        if (n.op === '*') {
            if (a.unit === 'scalar') return { unit: b.unit, error: '' };
            if (b.unit === 'scalar') return { unit: a.unit, error: '' };
            return { unit: null, error: 'در ضرب، حداقل یکی از دو طرف باید «عدد بدون واحد» باشد.' };
        }
        if (n.op === '/') {
            if (b.unit === 'scalar') return { unit: a.unit, error: '' };
            if (a.unit === b.unit) return { unit: 'scalar', error: '' };
            return { unit: null, error: 'در تقسیم، مخرج باید «عدد بدون واحد» یا هم‌واحد با صورت باشد.' };
        }
        if (n.op === '^') {
            if (b.unit === 'scalar') return { unit: a.unit, error: '' };
            return { unit: null, error: 'در توان، نما باید «عدد بدون واحد» باشد.' };
        }
    }
    return { unit: null, error: '' };
}

@Component({
    selector: 'loan-formula-builder',
    standalone: true,
    imports: [CommonModule, FormsModule, ReferenceUiModule, VariableExplorerComponent],
    template: `
        <div class="builder-shell" dir="rtl">
            <div class="builder-tokens" dir="ltr" aria-label="اجزای فرمول">
                <span *ngIf="!tokens.length" class="builder-empty" dir="rtl">
                    هنوز جزئی اضافه نشده است؛ از دکمه‌های زیر متغیر، عدد یا عملگر اضافه کنید.
                </span>
                <span
                    *ngFor="let t of tokens; let i = index"
                    class="builder-chip"
                    [class.chip-op]="t.kind === 'op' || t.kind === 'paren'"
                    [class.chip-var]="t.kind === 'variable'"
                    [class.chip-lit]="t.kind === 'literal'"
                >
                    <ng-container [ngSwitch]="t.kind">
                        <span *ngSwitchCase="'variable'" dir="rtl">{{ t.label }}</span>
                        <span *ngSwitchCase="'literal'" dir="ltr">{{ t.value }}</span>
                        <span *ngSwitchCase="'op'" dir="ltr">{{ opSymbol(t.op) }}</span>
                        <span *ngSwitchCase="'paren'" dir="ltr">{{ t.value }}</span>
                    </ng-container>
                    <button
                        *ngIf="!disabled"
                        type="button"
                        class="chip-remove"
                        (click)="removeAt(i)"
                        aria-label="حذف این مورد"
                    >
                        ×
                    </button>
                </span>
            </div>

            <p *ngIf="parseError" class="builder-error" role="alert">{{ parseError }}</p>

            <div class="builder-controls" *ngIf="!disabled">
                <div class="builder-operators">
                    <span class="builder-label">عملگرها:</span>
                    <button
                        *ngFor="let op of quickOperators"
                        pButton
                        type="button"
                        class="p-button-sm p-button-outlined"
                        (click)="addOp(op.value)"
                    >
                        {{ op.label }}
                    </button>
                    <button pButton type="button" class="p-button-sm p-button-outlined p-button-secondary" (click)="addParen('(')">
                        <span dir="ltr">(</span> پرانتز باز
                    </button>
                    <button pButton type="button" class="p-button-sm p-button-outlined p-button-secondary" (click)="addParen(')')">
                        <span dir="ltr">)</span> پرانتز بسته
                    </button>
                </div>

                <div class="builder-add-row">
                    <div class="builder-number-box">
                        <input
                            pInputText
                            [(ngModel)]="pendingNumber"
                            inputmode="decimal"
                            dir="ltr"
                            placeholder="عدد (مثلاً 2 یا 0.1)"
                            (keyup.enter)="addNumber()"
                        />
                        <p-dropdown
                            [(ngModel)]="pendingUnit"
                            [options]="unitChoices"
                            optionLabel="label"
                            optionValue="value"
                            [style]="{ minWidth: '8.5rem' }"
                        ></p-dropdown>
                        <button
                            pButton
                            type="button"
                            icon="pi pi-plus"
                            class="p-button-sm"
                            (click)="addNumber()"
                            [disabled]="!validDecimal(pendingNumber)"
                        >
                            افزودن عدد
                        </button>
                    </div>

                    <div class="builder-actions-right">
                        <button
                            pButton
                            type="button"
                            icon="pi pi-sliders-h"
                            class="p-button-sm p-button-outlined"
                            (click)="showVariables = !showVariables"
                        >
                            {{ showVariables ? 'بستن فهرست متغیرها' : 'افزودن متغیر' }}
                        </button>
                        <button
                            pButton
                            type="button"
                            icon="pi pi-step-backward"
                            class="p-button-sm p-button-outlined p-button-secondary"
                            (click)="backspace()"
                            [disabled]="!tokens.length"
                        >
                            حذف آخری
                        </button>
                        <button
                            pButton
                            type="button"
                            icon="pi pi-trash"
                            class="p-button-sm p-button-outlined p-button-danger"
                            (click)="clear()"
                            [disabled]="!tokens.length"
                        >
                            پاک کردن
                        </button>
                    </div>
                </div>

                <loan-variable-explorer
                    *ngIf="showVariables"
                    [variables]="variables"
                    [disabled]="disabled"
                    (selected)="addVariable($event)"
                />
            </div>
        </div>
    `,
    styles: [
        `
            .builder-shell {
                display: flex;
                flex-direction: column;
                gap: 0.75rem;
            }
            .builder-tokens {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 0.45rem;
                min-height: 3.25rem;
                padding: 0.75rem;
                border: 1px dashed var(--loan-line, #cbd5e1);
                border-radius: 0.6rem;
                background: var(--loan-surface-soft, #f8fafc);
            }
            .builder-empty {
                color: var(--loan-muted, #64748b);
                font-size: 0.9rem;
            }
            .builder-chip {
                display: inline-flex;
                align-items: center;
                gap: 0.35rem;
                padding: 0.3rem 0.6rem;
                border-radius: 999px;
                font-weight: 600;
                font-size: 0.92rem;
                border: 1px solid var(--loan-line, #cbd5e1);
                background: #fff;
            }
            .chip-var {
                background: #ecfdf5;
                border-color: #6ee7b7;
                color: #065f46;
            }
            .chip-lit {
                background: #eff6ff;
                border-color: #93c5fd;
                color: #1e40af;
            }
            .chip-op {
                background: #f1f5f9;
                color: #0f172a;
                font-weight: 700;
            }
            .chip-remove {
                border: 0;
                background: transparent;
                color: #dc2626;
                cursor: pointer;
                font-weight: 700;
                padding: 0 0.15rem;
                line-height: 1;
            }
            .builder-error {
                color: #dc2626;
                margin: 0;
                font-size: 0.88rem;
            }
            .builder-controls {
                display: flex;
                flex-direction: column;
                gap: 0.65rem;
            }
            .builder-operators {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 0.4rem;
            }
            .builder-label {
                font-weight: 600;
                margin-inline-end: 0.25rem;
            }
            .builder-add-row {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                justify-content: space-between;
                gap: 0.65rem;
            }
            .builder-number-box {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 0.45rem;
            }
            .builder-number-box input {
                width: 10rem;
            }
            .builder-actions-right {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 0.4rem;
            }
        `,
    ],
})
export class FormulaBuilderComponent implements OnChanges {
    @Input() node!: FormulaNode;
    @Input() variables: FormulaVariable[] = [];
    @Input() disabled = false;
    @Output() nodeChange = new EventEmitter<FormulaNode>();
    @Output() errorChange = new EventEmitter<string>();

    tokens: FormulaToken[] = [];
    parseError = '';
    showVariables = true;
    pendingNumber = '';
    pendingUnit = 'scalar';
    private lastSyncedJson = '';

    readonly quickOperators: { value: '+' | '-' | '*' | '/' | '^' | '<' | '>' | '=' | '<=' | '>='; label: string }[] = [
        { value: '+', label: '+ جمع' },
        { value: '-', label: '− تفریق' },
        { value: '*', label: '× ضرب' },
        { value: '/', label: '÷ تقسیم' },
        { value: '^', label: '^ توان' },
        { value: '>', label: '>' },
        { value: '<', label: '<' },
        { value: '=', label: '=' },
    ];
    readonly unitChoices = [
        { value: 'scalar', label: 'عدد بدون واحد' },
        { value: 'count', label: 'تعداد' },
        { value: 'money:unspecified', label: 'مبلغ' },
        { value: 'rate:unspecified', label: 'نرخ' },
        { value: 'duration:unspecified', label: 'مدت' },
    ];
    validDecimal = decimalInputValid;
    unit = unitLabel;

    ngOnChanges(changes: SimpleChanges) {
        if (changes['node'] || changes['variables']) {
            const json = JSON.stringify(this.node ?? null);
            if (json === this.lastSyncedJson) return;
            const converted = astToTokens(this.node, this.variables);
            if (converted) {
                this.tokens = converted;
                // Avoid showing an empty default '0' literal if starting fresh with default literal('0')
                if (this.tokens.length === 1 && this.tokens[0].kind === 'literal' && this.tokens[0].value === '0') {
                    this.tokens = [];
                }
                this.parseError = '';
            }
        }
    }

    opSymbol(op: string): string {
        return ({ '*': '×', '/': '÷', '-': '−', '<=': '≤', '>=': '≥' } as Record<string, string>)[op] ?? operatorLabels[op] ?? op;
    }

    addVariable(v: FormulaVariable) {
        this.tokens = [...this.tokens, { kind: 'variable', id: v.id, label: v.label }];
        this.syncAst();
    }

    addNumber() {
        if (!decimalInputValid(this.pendingNumber)) return;
        this.tokens = [...this.tokens, { kind: 'literal', value: this.pendingNumber.trim(), unit: this.pendingUnit }];
        this.pendingNumber = '';
        this.syncAst();
    }

    addOp(op: '+' | '-' | '*' | '/' | '^' | '<' | '>' | '=' | '<=' | '>=') {
        this.tokens = [...this.tokens, { kind: 'op', op }];
        this.syncAst();
    }

    addParen(value: '(' | ')') {
        this.tokens = [...this.tokens, { kind: 'paren', value }];
        this.syncAst();
    }

    removeAt(index: number) {
        this.tokens = this.tokens.filter((_, i) => i !== index);
        this.syncAst();
    }

    backspace() {
        if (!this.tokens.length) return;
        this.tokens = this.tokens.slice(0, -1);
        this.syncAst();
    }

    clear() {
        this.tokens = [];
        this.syncAst();
    }

    private syncAst() {
        const { node, error } = tokensToAst(this.tokens);
        const unitCheck = node ? validateAstUnits(node, this.variables) : { unit: null, error: '' };
        const combinedError = error || unitCheck.error;
        this.parseError = combinedError;
        this.errorChange.emit(combinedError);
        if (node) {
            this.lastSyncedJson = JSON.stringify(node);
            this.nodeChange.emit(node);
        }
    }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
export interface FormulaType {
    type: 'decimal' | 'boolean';
    unit: string;
}
export type FormulaNode =
    | ({ kind: 'literal'; value: string | boolean } & FormulaType)
    | { kind: 'variable'; id: string }
    | { kind: 'formula'; id: string; revision: string }
    | { kind: 'binary'; op: string; left: FormulaNode; right: FormulaNode }
    | { kind: 'if'; condition: FormulaNode; then: FormulaNode; else: FormulaNode }
    | { kind: 'function'; name: string; args: FormulaNode[] };
export interface FormulaDefinition {
    language: 'loan-ast-v1';
    purpose: string;
    title?: string;
    result: FormulaType;
    expression: FormulaNode;
}
export interface FormulaVersion {
    id: string;
    formulaId: string;
    version: number;
    revision: string;
    definition: FormulaDefinition;
    fingerprint: string;
    financialExecution: false;
    lifecycle?: string;
    source?: { id: string; revision: string } | null;
}
export interface FormulaVariable extends FormulaType {
    id: string;
    label: string;
    origin: string;
    availability: string;
    requirement: string;
}
export interface FormulaCommand {
    action: string;
    id: string | null;
    key: string;
    body: Record<string, unknown>;
}
@Injectable({ providedIn: 'root' })
export class FormulaClient {
    private base = environment.apiUrl.replace(/\/$/, '') + '/formula-definitions';
    constructor(private http: HttpClient) {}
    catalog() {
        return this.http.get<{
            purposes: string[];
            categories?: { id: string; label: string }[];
            variables: FormulaVariable[];
        }>(this.base + '/catalog');
    }
    list() {
        return this.http.get<{ items: FormulaVersion[] }>(this.base);
    }
    read(id: string) {
        return this.http.get<FormulaVersion>(this.base + '/' + id);
    }
    deleteDraft(id: string) {
        return this.http.post<{ deleted: boolean; id: string }>(this.base + '/' + id + '/delete', {});
    }
    history(id: string) {
        return this.http.get<unknown[]>(this.base + '/' + id + '/history');
    }
    recover(key: string) {
        return this.http.get<any>(this.base + '/operations/' + key);
    }
    execute(c: FormulaCommand) {
        return this.http.post<any>(this.base + (c.id ? '/' + c.id + '/' + c.action : ''), c.body, {
            headers: { 'Idempotency-Key': c.key },
        });
    }
}

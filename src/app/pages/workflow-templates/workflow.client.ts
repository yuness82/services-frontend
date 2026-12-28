import { Inject, Injectable, InjectionToken } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export type Action = 'initiate' | 'approve' | 'final' | 'initiate-final';
export interface Step {
    id: string;
    title: string;
    unitId: number | null;
    postId: number | null;
    action: Action;
    next: string | null;
    reject: boolean;
    returnToStart: boolean;
    signature: boolean;
    notes: string;
}
export interface Definition {
    name: string;
    description: string;
    purpose: string;
    typeId: string | null;
    steps: Step[];
}
export interface Revision {
    version: number;
    revision: number;
    updatedAt: string;
    actorRef: string;
}
export interface Binding {
    stepId: string;
    unitTitle: string | null;
    postTitle: string | null;
    priority: number | null;
}
export interface Validation {
    messages: string[];
    bindings: Binding[];
}
export interface Snapshot extends Revision {
    id: string;
    definition: Definition;
    validation: Validation;
}
export interface Summary {
    id: string;
    name: string;
    description: string;
    purpose: string;
    typeId: string | null;
    startUnit: string | null;
    startPost?: string | null;
    unitTitles?: string | null;
    postTitles?: string | null;
    version: number;
    revision: number;
    count: number;
    updatedAt: string;
}
export interface Unit {
    id: number;
    parentId: number | null;
    title: string;
}
export interface Post {
    id: number;
    title: string;
    priority: number | null;
}
export interface Options {
    units: Unit[];
    types: { id: string; title: string }[];
}
export function ordered(steps: Step[]) {
    steps.forEach((s, i) => (s.next = steps[i + 1]?.id ?? null));
}
export const WORKFLOW_API_URL = new InjectionToken<string>('WORKFLOW_API_URL', {
    providedIn: 'root',
    factory: () => environment.apiUrl + 'workflow-templates',
});
@Injectable({ providedIn: 'root' })
export class WorkflowClient {
    constructor(
        private http: HttpClient,
        @Inject(WORKFLOW_API_URL) private url: string,
    ) {}
    list() {
        return this.http.get<Summary[]>(this.url);
    }
    options() {
        return this.http.get<Options>(this.url + '/options');
    }
    posts(unit: number) {
        return this.http.get<Post[]>(this.url + '/units/' + unit + '/posts');
    }
    read(id: string) {
        return this.http.get<Snapshot>(this.url + '/' + id);
    }
    create(
        id: string,
        definition: Definition,
        startPostIds?: number[],
        startPostTitles?: Record<string, string>,
    ) {
        return this.http.post<Snapshot & { createdCount?: number; createdIds?: string[] }>(this.url, {
            id,
            definition,
            ...(startPostIds?.length ? { startPostIds, startPostTitles } : {}),
        });
    }
    edit(id: string, base: Revision, definition: Definition) {
        return this.http.put<Snapshot>(this.url + '/' + id, {
            version: base.version,
            revision: base.revision,
            definition,
        });
    }
    copy(id: string, source: Snapshot, name: string) {
        return this.http.post<Snapshot>(this.url + '/copy', {
            id,
            sourceId: source.id,
            version: source.version,
            revision: source.revision,
            name,
        });
    }
    validate(d: Definition) {
        return this.http.post<Validation>(this.url + '/validate', d);
    }
    history(id: string) {
        return this.http.get<Revision[]>(this.url + '/' + id + '/history');
    }
    at(id: string, r: Revision) {
        return this.http.get<Snapshot>(
            this.url + '/' + id + '/versions/' + r.version + '/revisions/' + r.revision,
        );
    }
    version(base: Snapshot) {
        return this.http.post<Snapshot>(this.url + '/' + base.id + '/versions', {
            version: base.version,
            revision: base.revision,
        });
    }
}

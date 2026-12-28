import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EmptyResultModalService {
    private pendingFilter = false;
    readonly visible$ = new BehaviorSubject<boolean>(false);

    markFilterSubmitted(): void {
        this.pendingFilter = true;
    }

    clearPendingFilter(): void {
        this.pendingFilter = false;
    }

    notifyTableUpdate(tableData: unknown[] | null | undefined, loading?: boolean): void {
        if (!this.pendingFilter || loading === true) return;
        this.pendingFilter = false;
        if (!Array.isArray(tableData) || tableData.length === 0) {
            this.visible$.next(true);
        }
    }

    close(): void {
        this.visible$.next(false);
    }
}

import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root',
})
export class BrandIntroService {
    private introCompleted = false;

    shouldPlayIntro(): boolean {
        if (this.introCompleted) {
            return false;
        }
        if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                this.introCompleted = true;
                return false;
            }
        }
        return true;
    }

    markCompleted(): void {
        this.introCompleted = true;
    }

    reset(): void {
        this.introCompleted = false;
    }
}

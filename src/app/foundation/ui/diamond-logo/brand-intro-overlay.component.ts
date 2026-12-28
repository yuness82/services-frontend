import { CommonModule } from '@angular/common';
import {
    AfterViewInit,
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    ElementRef,
    EventEmitter,
    Input,
    NgZone,
    OnDestroy,
    Output,
    ViewChild,
} from '@angular/core';
import { DiamondLogoComponent } from './diamond-logo.component';
import { BrandIntroService } from './brand-intro.service';

@Component({
    selector: 'app-brand-intro-overlay',
    standalone: true,
    imports: [CommonModule, DiamondLogoComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <div *ngIf="active" class="brand-intro-stage" aria-hidden="true">
            <div #auraRef class="brand-intro-aura"></div>
            <div #carrierRef class="brand-intro-carrier">
                <div #spinnerRef class="brand-intro-spinner">
                    <app-diamond-logo
                        [size]="stageSize"
                        [glow]="true"
                        [continuous]="false"
                        [decorative]="true"
                    ></app-diamond-logo>
                </div>
            </div>
        </div>
    `,
    styles: [`
        .brand-intro-stage {
            position: fixed;
            inset: 0;
            pointer-events: none;
            z-index: 1200;
            overflow: hidden;
        }

        .brand-intro-aura {
            position: fixed;
            left: 50%;
            top: 50%;
            width: clamp(160px, 28vw, 260px);
            height: clamp(160px, 28vw, 260px);
            transform: translate3d(-50%, -50%, 0);
            border-radius: 9999px;
            background: radial-gradient(
                circle,
                rgba(191, 219, 254, 0.36) 0%,
                rgba(59, 130, 246, 0.14) 48%,
                rgba(15, 23, 42, 0) 74%
            );
            opacity: 0;
            will-change: opacity, transform;
        }

        .brand-intro-carrier {
            position: fixed;
            left: 50%;
            top: 50%;
            transform: translate3d(-50%, -50%, 0) scale(0.45);
            opacity: 0;
            will-change: transform, opacity;
            transform-origin: center center;
        }

        .brand-intro-spinner {
            perspective: 900px;
            transform-style: preserve-3d;
            will-change: transform;
        }

        @media (prefers-reduced-motion: reduce) {
            .brand-intro-stage {
                display: none !important;
            }
        }
    `],
})
export class BrandIntroOverlayComponent implements AfterViewInit, OnDestroy {
    @Input() targetElement?: HTMLElement | null;
    @Output() completed = new EventEmitter<void>();

    @ViewChild('carrierRef') carrierRef?: ElementRef<HTMLElement>;
    @ViewChild('spinnerRef') spinnerRef?: ElementRef<HTMLElement>;
    @ViewChild('auraRef') auraRef?: ElementRef<HTMLElement>;

    active = false;
    stageSize = 120;

    private activeAnimations: Animation[] = [];
    private fallbackTimer: ReturnType<typeof setTimeout> | null = null;
    private destroyed = false;

    constructor(
        private readonly introService: BrandIntroService,
        private readonly ngZone: NgZone,
        private readonly cdr: ChangeDetectorRef
    ) {}

    ngAfterViewInit(): void {
        if (!this.introService.shouldPlayIntro()) {
            this.finishImmediately();
            return;
        }

        if (typeof window === 'undefined' || typeof Element.prototype.animate !== 'function') {
            this.finishImmediately();
            return;
        }

        this.stageSize = Math.round(Math.min(128, Math.max(84, window.innerWidth * 0.14)));
        this.active = true;
        this.cdr.detectChanges();

        this.ngZone.runOutsideAngular(() => {
            requestAnimationFrame(() => {
                if (!this.destroyed) {
                    void this.runSequence();
                }
            });
        });
    }

    private async runSequence(): Promise<void> {
        const carrier = this.carrierRef?.nativeElement;
        const spinner = this.spinnerRef?.nativeElement;
        const aura = this.auraRef?.nativeElement;

        if (!carrier || !spinner) {
            this.completeSequence();
            return;
        }

        // Safety fallback so header logo is always guaranteed visible even if an animation stalls
        this.fallbackTimer = setTimeout(() => {
            this.completeSequence();
        }, 3600);

        try {
            // Stage 1: Initial appearance at center (550ms)
            const appearAnim = carrier.animate(
                [
                    { transform: 'translate3d(-50%, -50%, 0) scale(0.45)', opacity: 0 },
                    { transform: 'translate3d(-50%, -50%, 0) scale(1)', opacity: 1 },
                ],
                {
                    duration: 550,
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    fill: 'forwards',
                }
            );
            this.activeAnimations.push(appearAnim);

            if (aura) {
                const auraIn = aura.animate(
                    [
                        { opacity: 0, transform: 'translate3d(-50%, -50%, 0) scale(0.75)' },
                        { opacity: 1, transform: 'translate3d(-50%, -50%, 0) scale(1)' },
                    ],
                    { duration: 600, easing: 'ease-out', fill: 'forwards' }
                );
                this.activeAnimations.push(auraIn);
            }

            await appearAnim.finished;
            if (this.destroyed) return;

            // Stage 2: 3D Rotation in center (1200ms)
            const rotateAnim = spinner.animate(
                [
                    { transform: 'perspective(900px) rotateY(0deg) rotateX(10deg) scale(1)' },
                    { transform: 'perspective(900px) rotateY(180deg) rotateX(-8deg) scale(1.08)' },
                    { transform: 'perspective(900px) rotateY(360deg) rotateX(0deg) scale(1)' },
                ],
                {
                    duration: 1200,
                    easing: 'cubic-bezier(0.45, 0.05, 0.55, 0.95)',
                    fill: 'forwards',
                }
            );
            this.activeAnimations.push(rotateAnim);
            await rotateAnim.finished;
            if (this.destroyed) return;

            // Stage 3: FLIP Center-to-Header transition (950ms)
            if (aura) {
                const auraOut = aura.animate(
                    [
                        { opacity: 1, transform: 'translate3d(-50%, -50%, 0) scale(1)' },
                        { opacity: 0, transform: 'translate3d(-50%, -50%, 0) scale(0.5)' },
                    ],
                    { duration: 400, easing: 'ease-in', fill: 'forwards' }
                );
                this.activeAnimations.push(auraOut);
            }

            const targetRect = this.targetElement?.getBoundingClientRect();
            if (!targetRect || targetRect.width === 0 || targetRect.height === 0) {
                this.completeSequence();
                return;
            }

            const viewportCenterX = window.innerWidth / 2;
            const viewportCenterY = window.innerHeight / 2;
            const targetCenterX = targetRect.left + targetRect.width / 2;
            const targetCenterY = targetRect.top + targetRect.height / 2;
            const deltaX = targetCenterX - viewportCenterX;
            const deltaY = targetCenterY - viewportCenterY;
            const headerLogoPx = Math.min(targetRect.width, targetRect.height) * 0.86;
            const targetScale = Math.max(0.18, headerLogoPx / this.stageSize);

            const flyAnim = carrier.animate(
                [
                    {
                        transform: 'translate3d(-50%, -50%, 0) scale(1)',
                        opacity: 1,
                    },
                    {
                        transform: `translate3d(calc(-50% + ${deltaX}px), calc(-50% + ${deltaY}px), 0) scale(${targetScale})`,
                        opacity: 1,
                    },
                ],
                {
                    duration: 950,
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    fill: 'forwards',
                }
            );
            this.activeAnimations.push(flyAnim);
            await flyAnim.finished;
            if (this.destroyed) return;

            this.completeSequence();
        } catch {
            this.completeSequence();
        }
    }

    private finishImmediately(): void {
        this.introService.markCompleted();
        this.active = false;
        this.completed.emit();
    }

    private completeSequence(): void {
        if (this.destroyed) return;
        if (this.fallbackTimer) {
            clearTimeout(this.fallbackTimer);
            this.fallbackTimer = null;
        }
        this.ngZone.run(() => {
            this.introService.markCompleted();
            this.active = false;
            this.completed.emit();
            this.cdr.markForCheck();
        });
    }

    ngOnDestroy(): void {
        this.destroyed = true;
        if (this.fallbackTimer) {
            clearTimeout(this.fallbackTimer);
            this.fallbackTimer = null;
        }
        for (const anim of this.activeAnimations) {
            anim.cancel();
        }
        this.activeAnimations = [];
    }
}

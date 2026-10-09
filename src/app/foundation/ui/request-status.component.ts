import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RequestActivityService } from '../http/request-activity.service';
@Component({ selector: 'loan-request-status', standalone: true, imports: [CommonModule],
  template: `<div *ngIf="activity.pending$ | async" role="status" aria-live="polite" dir="rtl">در حال ارتباط با سامانه…</div>`,
  styles: [`div{position:fixed;inset-block-start:0;inset-inline:0;text-align:center;background:var(--primary-color);color:var(--primary-color-text);padding:.3rem;z-index:1500;pointer-events:none}`],
})
export class RequestStatusComponent { constructor(public readonly activity: RequestActivityService) {} }

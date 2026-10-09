import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
@Component({
  selector: 'loan-page-frame', standalone: true, imports: [CommonModule],
  template: `<section dir="rtl" [attr.aria-busy]="loading"><header><h1>{{ title }}</h1><p *ngIf="description">{{ description }}</p></header>
    <p *ngIf="loading" role="status" aria-live="polite">در حال دریافت اطلاعات…</p>
    <p *ngIf="error" role="alert">{{ error }}</p><p *ngIf="empty && !loading && !error">اطلاعاتی برای نمایش وجود ندارد.</p>
    <ng-content></ng-content></section>`,
  styles: [`:host{display:block}section{max-width:100%;padding:1rem}h1{font-size:1.5rem;margin-block:0 1rem}header p{line-height:1.8}[role=alert]{border-inline-start:4px solid var(--red-500);padding:1rem}`],
})
export class PageFrameComponent {
  @Input() title = '';
  @Input() description = '';
  @Input() loading = false;
  @Input() empty = false;
  @Input() error = '';
}

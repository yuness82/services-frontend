import { CommonModule } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { LOAN_GROUPS_DATA, LoanGroup, LoanGroupsDataSource } from './loan-groups.data';

@Component({
  standalone: true,
  imports: [CommonModule, PageFrameComponent],
  template: `<loan-page-frame title="گروه‌های وام"
    description="پیش‌نمایش توسعه؛ داده‌های نمایشی مصنوعی‌اند. اتصال عملیاتی و دسترسی تولید تأیید نشده است."
    [loading]="loading" [empty]="!loading && !error && groups.length === 0" [error]="error">
    <div class="table-scroll" *ngIf="!loading && !error && groups.length">
      <table><caption>فهرست نمایشی گروه‌های وام</caption>
        <thead><tr><th scope="col">کد گروه</th><th scope="col">عنوان گروه</th><th scope="col">وضعیت گروه</th></tr></thead>
        <tbody><tr *ngFor="let group of groups"><td>{{group.code}}</td><td>{{group.title}}</td>
          <td>{{group.isActive ? 'فعال' : 'غیرفعال'}}</td></tr></tbody>
      </table>
    </div>
  </loan-page-frame>`,
  styles: [`.table-scroll{overflow-x:auto}table{width:100%;border-collapse:collapse;text-align:start}caption{text-align:start;padding-block:1rem}th,td{padding:.75rem;border-block-end:1px solid var(--surface-border)}th{background:var(--surface-card)}`],
})
export class LoanGroupsComponent implements OnInit, OnDestroy {
  groups: readonly LoanGroup[] = [];
  loading = true;
  error = '';
  private subscription?: Subscription;

  constructor(@Inject(LOAN_GROUPS_DATA) private readonly data: LoanGroupsDataSource) {}

  ngOnInit(): void {
    this.subscription = this.data.read().subscribe({
      next: groups => { this.groups = groups; this.loading = false; },
      error: () => {
        this.groups = [];
        this.loading = false;
        this.error = 'نمایش گروه‌های وام در دسترس نیست. اتصال عملیاتی هنوز تأیید نشده است.';
      },
      complete: () => { this.loading = false; },
    });
  }

  ngOnDestroy(): void { this.subscription?.unsubscribe(); }
}

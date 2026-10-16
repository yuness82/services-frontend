import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { PageFrameComponent } from '../ui/page-frame.component';
import { developmentNavigation } from './loan-navigation';
import { environment } from '../../../environments/environment';
@Component({ standalone: true, imports: [CommonModule, RouterModule, PageFrameComponent],
  template: `<loan-page-frame title="پیش‌نمایش ساختار سامانه وام" description="محیط توسعه؛ این صفحه هیچ داده یا عملیات واقعی وام ندارد. مشاهده منو مجوز دسترسی نیست و ورود به صفحات موجود همچنان نیازمند احراز هویت است.">
  <p><a routerLink="/development/application-drafts">پیش‌نویس‌های من و پیگیری عملیات</a></p>
  <p><a routerLink="/loan/configuration/loan-groups">مدیریت گروه‌های وام</a> | <a routerLink="/loan/configuration/loan-types">مدیریت انواع وام</a></p>
  <p><a routerLink="/development/application-drafts/new">ایجاد پیش‌نویس درخواست وام — اتصال عملیاتی مسدود</a></p>
  <div class="catalog"><nav *ngFor="let group of groups" [attr.aria-label]="group.label"><h2>{{group.label}}</h2>
  <ul><li *ngFor="let item of group.items"><a *ngIf="!item.disabled; else planned" [routerLink]="item.routerLink">{{item.label}}</a><ng-template #planned><span>{{item.label}}</span></ng-template></li></ul>
  </nav></div></loan-page-frame>`,
  styles: [`.catalog{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:1rem}nav{border:1px solid var(--surface-border);border-radius:.5rem;padding:1rem;background:var(--surface-card)}h2{font-size:1.1rem}li{line-height:2.2}a:focus-visible{outline:2px solid var(--primary-color)}span{color:var(--text-color-secondary)}`],
})
export class CatalogPreviewComponent { readonly groups = developmentNavigation(environment.production); }

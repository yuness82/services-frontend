import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationItemComponent } from './notification-item.component';
import { DividerModule } from 'primeng/divider';
import { TooltipModule } from 'primeng/tooltip';
import { ProgressSpinnerModule } from 'primeng/progressspinner';



@NgModule({
  declarations: [
    NotificationItemComponent
  ],
  imports: [
    CommonModule,
    DividerModule,
    TooltipModule,
    ProgressSpinnerModule
  ],
  exports: [
    NotificationItemComponent
  ],
})
export class NotificationItemModule { }

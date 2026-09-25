import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserProfileWidgetComponent } from './user-profile-widget.component';



@NgModule({
  declarations: [
    UserProfileWidgetComponent
  ],
  imports: [
    CommonModule
  ],
  exports: [
    UserProfileWidgetComponent
  ]
})
export class UserProfileWidgetModule { }

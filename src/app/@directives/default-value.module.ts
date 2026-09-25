import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { DefaultValueDirective } from './default-value.directive';



@NgModule({
  declarations: [DefaultValueDirective],
  imports: [
    CommonModule,
  ], 
  exports: [DefaultValueDirective]
})
export class DefaultValueModule { }

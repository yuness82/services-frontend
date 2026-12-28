import { NgModule } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { PanelModule } from 'primeng/panel';
import { DropdownModule } from 'primeng/dropdown';
import { MultiSelectModule } from 'primeng/multiselect';
import { TreeModule } from 'primeng/tree';
import { CheckboxModule } from 'primeng/checkbox';
import { MessageModule } from 'primeng/message';
import { MessagesModule } from 'primeng/messages';
import { DynamicTableModule } from '../components/table/dynamic-table.module';
import { DynamicFilterModule } from '../components/dynamic-filter/dynamic-filter.module';

/** Presentation-only imports for existing feature modules and standalone screens.
 * No providers, IAM state, feature services or business contracts belong here. */
@NgModule({exports:[ButtonModule,InputTextModule,InputTextareaModule,PanelModule,DropdownModule,MultiSelectModule,TreeModule,CheckboxModule,MessageModule,MessagesModule,DynamicTableModule,DynamicFilterModule]})
export class ReferenceUiModule {}

import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FooterComponent,
  HeaderComponent,
} from '../components';

import {
  CapitalizePipe,
  PluralPipe,
  RoundPipe,
  TimingPipe,
  NumberWithCommasPipe,
} from './pipes';

import { DEFAULT_THEME } from './styles/theme.default';
import { COSMIC_THEME } from './styles/theme.cosmic';
import { CORPORATE_THEME } from './styles/theme.corporate';
import { DARK_THEME } from './styles/theme.dark';
import { RemoveModalComponent } from '@/components/Modal/remove-modal/remove-modal.component';
import { ConfirmationModalComponent } from '@/components/Modal/confirmation-modal/confirmation-modal.component';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';

const NB_MODULES = [
  CardModule,
  InputTextModule,
  CardModule
];
const COMPONENTS = [
  HeaderComponent,
  FooterComponent,
  RemoveModalComponent,
  ConfirmationModalComponent
];
const PIPES = [
  CapitalizePipe,
  PluralPipe,
  RoundPipe,
  TimingPipe,
  NumberWithCommasPipe,
];

@NgModule({
  imports: [CommonModule, ...NB_MODULES],
  exports: [CommonModule, ...PIPES, ...COMPONENTS],
  declarations: [...COMPONENTS, ...PIPES],
})
export class ThemeModule {
  static forRoot(): ModuleWithProviders<ThemeModule> {
    return {
      ngModule: ThemeModule,
    };
  }
}

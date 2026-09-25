import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ShowingHowToCalculateSalaryComponent } from './showing-how-to-calculate-salary.component';
import { TableModule } from 'primeng/table';
import { TreeTableModule } from 'primeng/treetable';
import { PersonelFinderModule } from '../personel-finder/personel-finder.module';
import { DropdownModule } from 'primeng/dropdown';
import { TreeModule } from 'primeng/tree';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { CardModule } from 'primeng/card';

@NgModule({
    declarations: [ShowingHowToCalculateSalaryComponent],
    imports: [
        CommonModule,
        TableModule,
        TreeTableModule,
        PersonelFinderModule,
        ButtonModule,
        DropdownModule,
        TreeModule,
        CardModule
    ],

    providers: [],
    exports: [ShowingHowToCalculateSalaryComponent],
})
export class ShowingHowToCalculateSalaryModule {}

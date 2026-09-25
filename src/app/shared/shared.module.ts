import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { CardModule } from 'primeng/card';
import { TreeModule } from 'primeng/tree';
import { InfoDialogComponent } from './info-dialog/info-dialog.component';
import { NotFoundPageComponent } from './not-found-page/not-found-page.component';

@NgModule({
    declarations: [InfoDialogComponent, NotFoundPageComponent],
    imports: [CommonModule, TreeModule, CardModule],
})
export class SharedModule {}

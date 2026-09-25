import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JsonPrettierPipe } from './json-prettier.pipe';

@NgModule({
    declarations: [JsonPrettierPipe],
    imports: [CommonModule],
    exports: [JsonPrettierPipe],
    providers: [],
})
export class JsonPrettierModule { }
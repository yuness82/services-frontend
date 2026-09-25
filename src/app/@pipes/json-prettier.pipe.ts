import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'jsonPrettier' })
export class JsonPrettierPipe implements PipeTransform {
    transform(value: any): any {        
        return JSON.stringify(value, null, 2).replace(' ', '&nbsp').replace('\n', '<br/>')
    }
}
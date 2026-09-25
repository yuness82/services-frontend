import { AbstractControl } from "@angular/forms"

export class CodeMeliValidator {
    bind(control: AbstractControl): { [key: string]: boolean } | null {
        if (control.value != undefined && control.value != null && control.value.length == 10) {
          if (
            control.value == '1111111111' ||
            control.value == '2222222222' ||
            control.value == '3333333333' ||
            control.value == '4444444444' ||
            control.value == '5555555555' ||
            control.value == '6666666666' ||
            control.value == '7777777777' ||
            control.value == '8888888888' ||
            control.value == '9999999999'
          ) {
            return { 'CodeMeli': true }
          }
          else {
            let c = parseInt(control.value.charAt(9));
    
            let n = parseInt(control.value.charAt(0)) * 10 +
              parseInt(control.value.charAt(1)) * 9 +
              parseInt(control.value.charAt(2)) * 8 +
              parseInt(control.value.charAt(3)) * 7 +
              parseInt(control.value.charAt(4)) * 6 +
              parseInt(control.value.charAt(5)) * 5 +
              parseInt(control.value.charAt(6)) * 4 +
              parseInt(control.value.charAt(7)) * 3 +
              parseInt(control.value.charAt(8)) * 2;
    
            let r = n - parseInt(String(n / 11)) * 11;
    
            if ((r == 0 && r == c) || (r == 1 && c == 1) || (r > 1 && c == 11 - r)) {
              return null
            }
            else {
              return { 'CodeMeli': true }
            }
          }
        }
        else {
          return { 'CodeMeli': true }
        }
      }
}
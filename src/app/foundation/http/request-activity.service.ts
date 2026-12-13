import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
@Injectable({ providedIn: 'root' })
export class RequestActivityService {
  private readonly count = new BehaviorSubject(0);
  readonly pending$ = this.count.asObservable();
  begin(): () => void {
    this.count.next(this.count.value + 1);
    let finished = false;
    return () => { if (!finished) { finished = true; this.count.next(Math.max(0, this.count.value - 1)); } };
  }
}

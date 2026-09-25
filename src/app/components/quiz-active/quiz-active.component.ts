import { Component, OnInit, Input } from '@angular/core';
import { MessageService } from 'primeng/api';
import { interval, Subscription } from 'rxjs';


@Component({
  selector: 'aja-quiz-active',
  templateUrl: './quiz-active.component.html',
  styleUrls: ['./quiz-active.component.scss']
})
export class QuizActiveComponent implements OnInit {
  @Input() questions;
timeLeft:number = 50
timerSubscription:Subscription|undefined
  selectedValue: string = 'val1';
  public currentQuestionId = 0;
  public answers: any[] = [];
  constructor(private messageService:MessageService) { }
  ngOnInit(){
    this.startTimer();
  }
  public onAnswer(questionId: number, answerId: number) {
    this.answers[questionId] = answerId;
  }

  public next() {
    this.currentQuestionId++;
  }

  public prev() {
    this.currentQuestionId--;
  }
startTimer(){
  this.timerSubscription = interval(1000).subscribe(()=>{

    if(this.timeLeft > 0 ){
      this.timeLeft--;
    }else{
     this.stopTimer()
    }
  })
}
stopTimer(){
  if(this.timerSubscription){
    this.timerSubscription.unsubscribe()
  }
}
getFormatterTime(){
  const hours = Math.floor(this.timeLeft / 3600)
  const minutes = Math.floor((this.timeLeft % 3600)/60)
  const seconds = Math.floor(this.timeLeft % 60)
  return `${this.pedzero(hours)}:${this.pedzero(minutes)}:${this.pedzero(seconds)}`
}

pedzero(num){
return num <10 ? '0' + num : num
}
  public verify() {
console.log(this.answers);
if(this.timeLeft<=0){
  this.messageService.add({
    key: "exam-toast",
    severity: "error",
    summary: "!عملیات ناموفق",
    detail: "زمان آزمون به اتمام رسیده است ",
    life: 3000,
})
}else{
  // const res = this.questions.filter((q, i) => q.answerId === this.answers[i]).length;
  // alert(`Your result is: ${res}/${this.questions.length}`)

  this.messageService.add({
    key: "exam-toast",
    severity: "success",
    summary: "عملیات موفق!",
    life: 3000,
})
}

  }

  public isAnsweredAll() {
    const answersCount = this.answers.filter(() => true).length;
    return this.questions.length === answersCount;
  }

}

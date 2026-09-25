import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'aja-quiz-item',
  templateUrl: './quiz-item.component.html',
  styleUrls: ['./quiz-item.component.scss']
})
export class QuizItemComponent {
  @Output() answer = new EventEmitter<any>();
  @Input() question;
  @Input() checkedIndex;


  OnInit(): void {


  }


  // public onChange(answerId: number) {
  //   this.answer.emit(answerId);
  // } 
   public onChange(value) {
    
    this.answer.emit(value);
    // console.log(value);
    
  }

}


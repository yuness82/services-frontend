import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllInfoComponent } from './base-item.component';

describe('AllInfoComponent', () => {
  let component: AllInfoComponent;
  let fixture: ComponentFixture<AllInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AllInfoComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AllInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

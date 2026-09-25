import { Component, EventEmitter, Input, OnInit, Output, forwardRef } from "@angular/core";
import { ControlValueAccessor, FormBuilder, FormGroup, NG_VALUE_ACCESSOR } from "@angular/forms";
import { DialogService } from "primeng/dynamicdialog";
import { Observable, map } from "rxjs";
import { OrganInterface } from "@/@interfaces/Organ.interface";
import { UserService } from "@/@services/user.service";
import { CreateCustomFlowComponent } from "./component/organ-select-modal.component";
import { an } from "@fullcalendar/core/internal-common";
import { CustomOrganSelectComponent } from "../custom-organ-select/custom-organ-select.component";
import { LoanRuleFormService } from "@/pages/loan-rule/loan-rule-form.service";


@Component({
  selector: 'aja-organ-select',
  templateUrl: './organ-select.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OrganSelectComponent),
      multi: true,
    },
  ],
})

export class OrganSelectComponent implements OnInit {

  group: FormGroup;
  @Input() disabled: boolean = false;
  loading: boolean = false
  @Output() onOrganSelect = new EventEmitter<any>();
  @Input() permissionFilter: boolean = true;//for filter result with user permission

  selectedOrganInfo: OrganInterface[] = []


  constructor(
    private fb: FormBuilder,
    public dialogServicePrime: DialogService,
    private UserService: UserService,
  ) {
    this.group = this.fb.group({
      control: null,
      organTitle: null,
      item: []
    });
  }


  async ngOnInit(): Promise<void> {
    this.onOrganSelect.subscribe(async organInfo => {
      if (!organInfo) {
        this.selectedOrganInfo = []
        return this.group.patchValue({
          control: null,
          organTitle: null,
        })
      }
      // this.getParentsByChildId(organInfo.id).subscribe(res => {
      //   this.selectedOrganInfo = res
      //   this.group.patchValue({
      //     control: +organInfo.id,
      //     organTitle: this.placeTitleGenerator(res)
      //   })
      // })
      else {
        this.selectedOrganInfo = organInfo
        this.group.patchValue({
          item: organInfo,
        })
        
      }
    })
  }

  get formControl() {
    return this.group.controls
  }

  // writeValue(data: string) {
  //   if (data) {
  //     // this.getParentsByChildId(data).subscribe(res => {
  //     //   this.selectedOrganInfo = res
  //     this.group.patchValue({
  //       control: data,
  //       organTitle: 1
  //     });
  //     // })
  //   } else {
  //     this.selectedOrganInfo = []
  //     this.group.reset();
  //   }
  // }

  placeTitleGenerator = (organInfo: OrganInterface[]): string => {
    return organInfo.reverse().map((pInfo: OrganInterface) => pInfo.Title).join(' - ')
  }

  registerOnChange(fn: any): void {
    this.group.valueChanges
      .pipe(map(() => (!this.group.invalid ? this.group.getRawValue().item : null)))
      .subscribe(fn);
  }
  registerOnTouched(fn: any): void {
    this.group.statusChanges.subscribe(fn);
  }
  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  edit = () => {
    this.openPlaceSearchModal()
  }
  clear = () => {
    this.group.patchValue({
      control: null,
      organTitle: null
    })
    this.onOrganSelect.emit(null)
  };

  openPlaceSearchModal = () => {
    this.dialogServicePrime.open(CustomOrganSelectComponent, {
      header: 'یگان ها مجاز دریافت وام',
      width: '70%',
      closable: false,
      data: {
        organParentsInfo: this.selectedOrganInfo,
        parentFormData: this.group,
        onOrganSelect: this.onOrganSelect,
        permissionFilter: this.permissionFilter,
      }
    })

  };
  getParentsByChildId(childId): Observable<OrganInterface[]> {
    this.loading = true
    return new Observable(subscriber => {
      this.UserService.getUserVirtualByOrganId(childId).subscribe({
        next: res => subscriber.next(res),
        complete: () => this.loading = false
      })
    })
  }
}